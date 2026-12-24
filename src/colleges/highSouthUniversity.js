import {universityHall} from './universityHall.js'
import {universityHigh} from './universityHigh.js'
import {universityCourts} from './universityCourts.js'
import {universityWest} from './universityWest.js'
import {wall,face,trim,ash,sides,pi} from '../architecture/range.js'
import {parcel,path,lawn,gravel,surround} from '../landscape/cover.js'
import {flags} from '../districts/central/pavement.js'
import {hoodMould} from '../architecture/hood.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {tree,broadleaf,shrub} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'

export function universityCollege(g){
  universityHigh()
  universityCourts()
  universityWest()
  universityHall()
  for(const edge of [
    [674.613,265,677.04,295.38],[677.04,295.38,680.31,324.95],
    [680.31,324.95,710.91,320.346],[710.91,320.346,722.227,320.217],
    [728.08,337.79,781.04,327.023],[781.04,327.023,780.64,318.844],
    [785.557,280.735,783.654,293.19],[779.211,281.401,779.11,280.2]
  ])wall(...edge,2.755)
  gardenWall()
  quadrangles(g)
  gardens(g)
}

// Gate in the garden wall from Geograph 8154129 and Univ, Master's
// Lodgings, garden photograph. Closed to the Master's private garden.
function gardenWall(){
  const w=wall(779.211,281.401,755.648,282.938,2.755)
  const gate=face(w,0,.24)
  for(const k of sides){
    gate.box(k*1.06,1.46,.065,.297,3.58,.342,trim)
    gate.box(k*1.06,3.24,.082,.451,.175,.43,trim)
    gate.beam(k*1.17,3.39,.11,k*.61,3.64,.11,.21,trim)
    gate.beam(k*.61,3.64,.11,0,4.06,.11,.21,trim)
  }
  gate.box(0,2.94,-.037,1.88,1.022,.307,ash)
  gate.gable(0,3.43,0,.34,.58,2.02,ash,pi/2)
  gate.box(0,1.12,.077,1.69,2.55,.146,'#574332')
  for(let j=-5;j<=5;j++)gate.box(j*.146,1.174,.16,.137,2.426,.049,'#604b37')
  hoodMould(gate,{spring:2.436,radius:.88,rise:.487,drop:2.51,colour:trim})
  shield(gate,{y:3.353,z:.21,size:.51,colour:trim})
}

// Carr 1902, plates facing pp.144 and 170, with the OS corner radii.
function flagWalk(g,a,b,width){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  const count=width>3?5:3,course=width/count
  for(let i=0;i<count;i++){
    const offset=((i+.5)*course-width/2)/length
    const shift=([x,z])=>[x-dz*offset,z+dx*offset]
    flags(g,shift(a),shift(b),course-.012)
  }
}

// The main walk runs north-south. In Radcliffe it crosses the grass
// east-west in line with the entry through the older range.
function quadrangles(g){
  parcel([[714,253],[745,252],[747,285],[715,286]],surround)
  parcel([[752,254],[783,255],[780,282],[753,284]],surround)
  for(const plot of [
    [[717,257.8],[718.6,255.9],[727.3,255.5],[728.56,256.94],[729.14,279.69],
      [726.94,282.04],[719.6,282.35],[718.21,280.68]],
    [[731.15,256.88],[732.72,255.19],[741.2,254.93],[743.13,256.41],
      [744.49,279.92],[742.58,281.66],[733.84,281.94],[731.83,279.6]],
    [[755.1,259.78],[756.51,258.07],[778.11,257.79],[778.8,258.77],[777.91,267.69],[755.59,268.72]],
    [[755.73,271.12],[777.64,270.07],[776.78,278.5],[775.31,279.73],[757.8,280.56],[756.19,279.61]]
  ])parcel(plot,lawn)
  path([[678.94,249.21],[704.46,245.94],[731,244.97],[749.73,244.56],[769.54,245.39],[788.36,247]],2.61)
  // Individual courses continue through both High Street gateways.
  for(const [a,b,width] of [
    [[729.59,244.27],[729.78,254.19],3.42],[[729.78,254.19],[730.48,281.37],2.11],
    [[726.71,282.27],[732.53,282.09],1.56],[[766.68,244.65],[766.11,257.1],3.27],
    [[766.11,257.1],[766.9,268.13],1.84],[[744.33,270.08],[778.64,268.57],1.88],
    [[706.94,256.31],[717.79,255.83],1.79]
  ])flagWalk(g,a,b,width)
  // Carr's winter photograph shows a single tree west of the tower.
  broadleaf(g,...world(760.81,262.51),11.42)
  for(const [a,b,h] of [[757,280,1.14],[758,279.9,1.29],[759,279.8,.93],[776.32,277.81,1.75],
    [775.26,278.38,1.13],[755.61,277.11,1.49],[755.52,275.86,1.03]])shrub(g,...world(a,b),h)
}

function gardens(g){
  parcel([[681,263],[707,256],[708,284],[700,286],[699,301],[678,304]],lawn)
  parcel([[731,301],[755,283],[772,282],[768,318],[780,326],[730,336]],lawn)
  path([[707.32,256.38],[706.05,258.67],[706.68,279.3],[699.68,284.48],[699.9,298.7],
    [709.94,299.33],[712.37,307.6],[712.32,313.18],[712.34,318.42]],1.64,gravel)
  path([[680.34,301.95],[699.9,298.7]],1.51)
  path([[768.06,283.69],[767.94,292.61],[765.61,316.91],[760,323.88],[734.18,329.38]],1.53)
  for(const [x,z,h] of [[688,267,7],[699,277,10],[687,297,8],[697,295,6],[752,310,10],[740,323,9],[762,301,8],[770,324,11]])
    tree(g,...world(x,z),h)
  for(let i=0;i<21;i++)shrub(g,...world(769.89-.116*i,294+i*1.08),.84+.31*Math.cos(i*2.42))
}
