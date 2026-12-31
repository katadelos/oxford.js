import {frontage,old,dress,iron} from '../../union/streetFabric.js'
import {face,groundLevel,sides} from '../../architecture/range.js'
import {newRoadSteps,channels} from './bulwarksPaving.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {material} from '../../architecture/materials.js'
import {boardedGate} from '../../colleges/parksBoundary.js'
import {shrubbery} from '../../university/parksPlanting.js'
import {parcel,lawn,path,gravel} from '../../landscape/cover.js'
import {standard,shrub} from '../../landscape/trees.js'
import {laneWall} from './bulwarksWall.js'

const dust={...gravel,colour:'#ada18b',priority:14}
const dark=material('iron','#393731')
function wicket(s,a,b){
  const f=frontage(s,a,b),w=f.w-.618
  for(const k of sides){
    const x=k*(w+.309)/2
    f.box(x,.861,0,.308,2.55,1.114,old)
    f.box(x,2.132,0,.374,.16,1.221,dress)
    f.obstacle(x,0,.309,1.114)
  }
  boardedGate(f,-w/2,1,w-.023,1.951,true)
}

// POX0012693. The narrow door off the west turn is shown stopped up
// in 1960. Retain the head and put the gate back in its rebate. The
// planks, latch and the condition of the coping are reconstructions.
function westDoor(s){
  const a=[43.39,239.12],b=[43.37,241.29],f=frontage(s,b,a)
  const width=1.241,spring=1.992
  laneWall(s,[[43.59,233.9],a],2.985,{width:.631,green:[1],reverse:true})
  laneWall(s,[b,[43.49,242.99],[44.46,244.03]],2.985,{width:.631,reverse:true})
  for(const k of sides){
    f.box(k*.853,.842,0,.474,2.99,.641,old)
    f.obstacle(k*.853,0,.474,.641)
  }
  jointedArch(face(f,0,.38),{width,spring,base:-.166,rise:.237,depth:.731,
    band:.249,rows:8,joint:.008,arris:.013,count:9,key:false})
  f.box(0,2.75,0,f.w,.541,.641,old)
  f.box(0,3.11,0,f.w+.091,.206,.698,dress)
  f.box(0,2.346,-.009,f.w,.292,.613,old)
  boardedGate(f,-width/2,1,width,2.012)
  f.box(0,2.106,.007,width,.25,.106,'#514137')
  f.box(0,.004,.051,width,.171,.716,old)
}

function bounds(s){
  // The last thick piece of the city boundary, OXWOCPBA §4.2.2.
  // Slacken the rake to follow the high ground inside the old ditch.
  laneWall(s,[[43.59,233.9,.384],[46.82,229.37,.197],[52.13,223.45],
    [65.82,213.747,-.392],[77.14,205.98,-.638]],2.796,{width:.843,green:[2,4]})
  laneWall(s,[[77.14,205.98],[86.14,201.87]],1.833,{green:[1]})
  laneWall(s,[[87.94,201.05],[89.47,199.03]],1.833)
  wicket(s,[86.14,201.87],[87.94,201.05])
  westDoor(s)
  laneWall(s,[[61.7,251.04],[63.27,251.51],[65.31,247.29],[68.46,245.36]],2.041)
  wicket(s,[68.46,245.36],[70.33,244.594])
  laneWall(s,[[70.33,244.594],[74.04,243.02],[75.86,240.59]],2.041,{green:[1]})
  laneWall(s,[[96.97,230.94],[101,229.36]],1.547)

  // The rectory garden and the old school garden close the acute
  // fork. Keep the little chamfer rather than ending in a stone point.
  const nose=[65.57,253.01]
  laneWall(s,[[95,235],[91.43,237.02]],2.317)
  wicket(s,[91.43,237.02],[89.38,238.17])
  laneWall(s,[[89.38,238.17],[78.62,244.43],[69.84,248.12],[67.93,249.41],
    [66.135,252.742],nose],2.317,{green:[2,4]})
  laneWall(s,[nose,[72.31,256.33],[80.81,261.97],[86.56,266.48],[93.94,273.891],
    [98.47,280.09],[103.246,287.31],[107.63,295.88],[110.24,302.29],[112.43,303.808]],
    2.419,{green:[1,3,4,6,8]})
  laneWall(s,[[76.35,259.011],[85.476,254.395]],1.744,{green:[1]})
  wicket(s,[85.476,254.395],[87.63,253.20])
  laneWall(s,[[87.63,253.20],[97.6,253.9]],1.744)
  laneWall(s,[[117.68,302.91],[119.8,297.4]],1.77,{green:[1]})
}

// Hoare shows two plain posts with daylight between them, and the
// projecting face of a small door let into the coping wall opposite.
function stops(s){
  const f=frontage(s,[39.933,236.37],[42.711,236.37])
  for(const k of sides){
    const x=k*.872,y=groundLevel(f,x,0)
    f.cyl(x,y+.42,0,.058,.073,1.052,dark,16)
    for(const h of [.048,.093,.861,.895])f.cyl(x,y+h,0,.081,.081,.026,iron,16)
    f.ball(x,y+.944,0,.066,.052,.066,dark)
    f.obstacle(x,0,.14,.14)
  }
}

function schoolYards(s){
  parcel([[43.4,240],[43.59,233.9],[52.13,223.45],[77.14,205.98],[89.47,199.03],
    [95.96,212.7],[98.1,229.37],[73,243.31],[65.47,247.41],[63.33,251.48],[44.46,244.03]],dust)
  path([[69.41,245.1],[68.96,241.19],[71.14,237.14],[72.14,235.426]],1.42)
  path([[68.96,241.19],[66.72,243.47],[64.31,246.59],[62.49,247.1]],1.25)
  path([[87.08,201.42],[86.22,205.54],[82.06,213.12],[77.53,217.82],[70.69,224.51]],1.5)
  parcel([[72.31,210.27],[85.089,203.9],[83.813,208.27],[79.702,213.73],[73.66,214.1]],lawn)
  shrubbery(s,[74.51,209.28],[82.996,205.009],1.418,1.54)
  shrubbery(s,[46.289,230.694],[51.31,224.757],.904,1.142)
  standard(s,79.75,209.139,7.94,'ash',{spread:.77})
  shrub(s,65.88,224.23,1.111)
  shrub(s,65.237,223.73,.64)
}

// In the 1920 aerial the trees obscure most of the rectory. Further
// south there is light above the curved wall and a clear interval
// before the crown behind the girls' school. Walks and planting are
// inferred within those masses, well before the college quadrangle.
function gardens(s){
  parcel([[65.57,253.01],[69.84,248.12],[78.62,244.43],[95,235],[98.38,253.33],
    [119.8,297.4],[112.43,303.808],[110.24,302.29],[107.63,295.88],[103.246,287.31],
    [98.47,280.09],[93.94,273.891],[86.56,266.48],[80.81,261.97]],lawn)
  path([[90.36,237.64],[92.08,241.78],[91.07,244.78],[87.424,248.057],
    [85.71,251.84],[86.553,253.798],[87.044,254.919],[92.836,258.972],[100.16,265.04],[106,266]],1.383)
  path([[91.07,244.78],[96.035,245.934],[101.543,243.581]],1.056)
  path([[92.836,258.972],[95.624,264.91],[103.13,278.244],[109.09,289.71],
    [111.126,291.671],[116.53,289.117]],1.035)
  for(const [a,b,w,h] of [
    [[68.5,252.8],[79.2,246.012],1.66,1.588],[[79.96,245.29],[87.54,240.969],2.17,2.271],
    [[73.42,255.382],[81.14,260.113],1.838,1.034],[[82.04,260.84],[89.34,267.47],1.681,1.674],
    [[92.83,252.731],[96.93,252.773],1.311,1.129],[[97.856,276.6],[102.84,284.17],1.271,1.463],
    [[108.944,295.061],[111.197,300.547],1.426,1.532],[[112.59,301.74],[117.73,297.04],1.553,1.36]
  ])shrubbery(s,a,b,w,h)
  for(const [x,z,h,kind,spread] of [
    [74.08,251.81,6.94,'holly',.821],[80.78,248.69,13.74,'lime',.951],
    [85.47,243.39,9.5,'beech',.842],[93.76,249.71,11.34,'elm',.897],
    [83.72,256.86,8.87,'ash',.85],[91.62,266.73,6.26,'orchard',.747],
    [103.15,283.04,5.34,'holly',.672],[112.92,296.54,10.71,'lime',.842]
  ])standard(s,x,z,h,kind,{spread})
}

export function schoolGrounds(s){
  bounds(s)
  stops(s)
  schoolYards(s)
  gardens(s)
  channels(s)
  newRoadSteps(s)
}
