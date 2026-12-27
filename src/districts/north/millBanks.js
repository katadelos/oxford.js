import {plantStand} from '../../landscape/v2/trees.js'
import {laidHedge} from '../../landscape/v2/hedges.js'
import {current} from '../../landscape/v2/season.js'
import {oval,path} from '../../landscape/cover.js'
import {margin as bankFlora} from './crawleyFlora.js'
import {osier} from './millOsier.js'
import {apley,bathTrees,raceStools} from '../../survey/millBanks.js'
import {bathingCloses} from '../../survey/millMargins.js'
import {windrushPaths} from '../../survey/windrushFields.js'
import {apleyWalk} from '../../survey/upperWindrush.js'

const {growth}=current
const rough={colour:'#798347',height:.33*growth,priority:4}
const mould={colour:'#6b6742',height:.043*growth,priority:6}
const margin={colour:'#8d904f',height:.11*growth,priority:10}
const tread={colour:'#a99977',height:0,priority:12}

export function millStand(g,locations){
  const stand=plantStand(g,locations.map(([species,a,b,height])=>({species,a,b,height,
    seed:(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0})))
  for(const {a,b,radius,angle,light} of stand){
    const r=radius*(.68-.31*light)
    oval(a,b,r,r*.74,angle,mould)
  }
}

export function thorn(g,{points,height,management,brush,width}){
  path(points,width+1.88,rough)
  path(points,width+.23,mould)
  laidHedge(g,points,height,{management,brush,width})
}

function walked(points,width){
  path(points,width+.86,margin)
  path(points,width*.73,tread)
}

// Apley Barn, SP3410. 194b is dry enough for the F.B. to take
// a bite out of its southern edge. Low sallow beside the two
// east-west drains, cut rods just outside the timber handrails.
export function apleyBanks(g){
  millStand(g,apley)
  for(const line of apleyWalk)walked(line.map(([a,b])=>[a,b]),line[1][2])
  for(const [i,p] of [
    [-16736,-4421.5,2.25,1.3],[-16734,-4422,2.25,2.1],
    [-16516,-4174,2.7,1.51],[-16515,-4176,2.53,1.17],
    [-16538,-4164,1.64,2.33],[-16535,-4163.6,1.7,1.78],
    [-16422,-4164,.43,2.45],[-16420,-4167,.61,1.35],[-16419,-4170,.56,2.16]
  ].entries())osier(g,...p,194+i)
}

export function bathingWalk(g){
  millStand(g,bathTrees)
  for(const [i,p] of raceStools.entries())osier(g,...p,197+i)
  for(const line of bathingCloses)thorn(g,line)
  for(const [points,width] of windrushPaths.slice(1,5))walked(points,width)
}

// New Mill 26. Put the small cut stools in the lee of the island,
// out of the working run to the wheel. The empty tongue looking north
// from 193 in POX0115664 is as important as the higher cover behind.
// Gate centre is 119 m round the orchard fence. Infer a worn turn at
// the pen and a grassier single track between the trained trees.
export function sluiceBanks(g){
  for(const [i,p] of [
    [-16825,-4528,-3.07,2.16],[-16824,-4525,-2.92,1.28],
    [-16824,-4512,2.86,1.67],[-16822,-4510,2.61,1.12],
    [-16822,-4488,-1.24,2.34],[-16820,-4487,-1.06,1.47],
    [-16809,-4475,-.94,1.33],[-16808,-4473,-1.15,1.91],
    [-16764,-4445,-1.36,1.86],[-16761,-4442,-.85,1.36]
  ].entries())osier(g,...p,266+i)
  bankFlora([[-16825,-4529],[-16826,-4524],[-16825,-4519]],true)
  bankFlora([[-16829,-4491],[-16825,-4489],[-16820,-4487]],true)
  bankFlora([[-16810,-4477],[-16809,-4474],[-16803,-4469]],true)
  bankFlora([[-16722,-4545],[-16713,-4546],[-16702,-4543]],false)
  walked([[-16710,-4496],[-16711.7,-4505],[-16713.92,-4510.77],[-16713,-4515.5]],1.17)
  path([[-16713,-4515.5],[-16712.7,-4524],[-16713.5,-4534]],1.22,margin)
  path([[-16721,-4525],[-16713,-4524],[-16704,-4525],[-16690,-4525]],.87,margin)
}
