import {Color} from 'three'
import {world} from '../../survey/southRoads.js'
import {rides} from '../../survey/wythamRides.js'
import {heightAt} from '../../landscape/terrain.js'
import {path,parcel} from '../../landscape/cover.js'
import {Batch,V,limb,random} from '../../landscape/v2/wood.js'
import {habits} from '../../landscape/v2/stand.js'
import {plantStand} from '../../landscape/v2/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {fieldSeed} from '../../landscape/v2/fieldEcology.js'

// SP 466 087, c.1910. On the OS the two rides fork then diverge
// sharply. Read the narrow upper one as a trodden way under standards.
// Maintain the broad grassy verges of the lower way into Great Plain.
const worn={colour:'#857155',height:0,priority:12}
const margin={colour:'#82774a',height:.048,priority:10}
const sward={colour:'#88914f',height:.135,priority:8}

export function wythamRide(g){
  for(const {points,width,worn:track} of rides){
    if(width>=7)path(points,width-1.5,sward)
    path(points,track+1.1,margin)
    path(points,track,worn,'track')
  }

  // Underwood being cut at the head of the ride. Leave a shelf of
  // light on the south side under the last oak, then look back into
  // the shade. The cut and these particular trees are conjectural.
  parcel([[-4470,-2264],[-4465,-2253],[-4473,-2236],[-4501,-2251],
    [-4518,-2267],[-4494,-2289]],{colour:'#878749',height:.27})
  const stems=[
    // Station from the bend at Holly Hill, then distance to the right.
    [-31,6.8,18,'ash'],[-24,-8.3,20,'beech'],[-19,4.2,11,'birch'],
    [-14,9.4,17,'ash'],[-11,-3.6,5.2,'hazel'],[-8,-8.7,15,'ash'],
    [-6,4.3,3.8,'holly'],[-4,9.2,22,'beech'],[-1,-4.6,18,'oak'],
    [3,-8.8,6.7,'hazel'],[4,3.1,14,'birch'],[6,5.3,12,'birch'],
    [8,-3,3.6,'hazel'],[10,-9.2,19,'ash'],[12,4.6,5,'holly'],
    [14,9.8,21,'ash'],[17,-4,16,'beech'],[19,2.7,2.2,'holly'],
    [21,5.4,17,'beech'],[22,-9,13,'birch'],[25,-4.6,5.4,'hazel'],
    [27,9.6,12,'ash'],[29,-8.8,20,'oak'],[32,3.9,17.5,'ash'],
    [36,6.8,3.1,'holly'],[38,9.7,14,'birch'],[41,-6.1,16,'ash'],
    [43,-3.2,2,'hazel'],[46,4.5,18,'beech'],[51,-4,1.6,'hazel'],
    [55,9,18,'oak'],[57,-8,2.8,'hazel'],[60,3.8,9.7,'birch']
  ]
  plantStand(g,stems.map(([s,d,height,species])=>{
    const [a,b]=station(s,d)
    return {a,b,height,species,seed:fieldSeed(a,b,1910)}
  }))
  stools(g)
}

function station(s,d){
  return [-4396+(-27*s+22*d)/Math.hypot(27,22),-2239+(-22*s-27*d)/Math.hypot(27,22)]
}

// Slant cuts at the edge of the last coupe. The old stool flares out
// of the bank behind the rods, each toe rooted at its own ground level.
function stools(g){
  const wood=new Batch(),rand=random(1904),cut=new Color(0xc79e66)
  for(const [s,d,n] of [[45,-2.3,6],[48,-4.8,8],[52,-2.6,5],[58,-4.2,6]]){
    const [a,b]=station(s,d)
    for(let i=0;i<n;i++){
      const r=.035+.034*rand(),t=2*Math.PI*(i+.34*rand())/n
      const x=Math.cos(t),z=Math.sin(t),spread=.13+.14*rand()
      const root=new V(a+x*spread,0,b+z*spread)
      root.y=heightAt(...world(root.x,root.z))
      const end=root.clone().add(new V(.075*x,.13+.18*rand(),.075*z))
      const foot=root.clone().add(new V(-.075*x,-.09,-.075*z))
      limb(wood,[foot,root,end],[r*1.9,r*1.48,r],8,0x6d5943)
      const centre=wood.p.length/3
      wood.point(end,cut)
      for(let j=0;j<8;j++)wood.index.push(centre,centre-8+j,centre-8+(j+1)%8)
    }
  }
  wood.finish(g,'Holly Hill · cut hazel')
}

// Retain the district's obstacle at each mapped tree. Only the close
// groups above and in the farm garden require individual specimen LODs.
export function estateTrees(g,trees){
  const records=trees.map(([a,b,height,species])=>{
    const seed=fieldSeed(a,b,1909),form=habits[species]
    const width=2*height*form.width*(.93+.21*(seed&255)/255)
    const diameter=height*form.diameter
    g.block(a,b,diameter,diameter,false)
    return {a,b,height,width,species,seed}
  })
  fieldTrees(g,records,[],{worldSpace:false})
}
