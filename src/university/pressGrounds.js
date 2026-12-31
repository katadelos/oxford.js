import {placed} from '../core/placement.js'
import {samples} from '../architecture/geometry/surfaces.js'
import {parcel,path,oval,lawn,gravel,surround} from '../landscape/cover.js'
import {ivy} from '../landscape/shoots.js'
import {standard,shrub} from '../landscape/trees.js'
import {random,treeSeed} from '../landscape/v2/random.js'
import {laidHedge} from '../landscape/v2/hedges.js'
import {pressPoint as at,pressTurn,pressPool} from './pressPlan.js'
import {agave,urn,pool} from './pressPool.js'
import {pressRail} from './pressRail.js'
import {pressConifer} from './pressConifer.js'

const {PI,cos,sin}=Math,tau=PI*2
const mould={height:.056,colour:'#54512f',priority:3}
const toSurvey=points=>points.map(([x,z])=>at(x,z))
const patch=(points,material)=>parcel(toSurvey(points),material)
function arc(x,z,w,d,start,angle,n=12){
  return samples(n,t=>[x+w*cos(start+t*angle),z+d*sin(start+t*angle)])
}

// POX0582096 (OS 1876, XXXIII.15.11) for the grassy island and round
// basin. Register the later 25-inch Jericho sheet on the same gate and
// pool. Keep the asymmetric return at the SW but omit the memorial.
function drives(g){
  patch([[-70.55,-27.19],[-6.18,-27.19],[-6.18,27.19],[-70.55,27.19]],surround)
  const edge=[...arc(-20.54,-14.08,7.45,8.45,-PI/2,PI/2),
    ...arc(-19.98,15.06,6.89,6.29,0,PI/2),
    ...arc(-42.35,13.4,13.98,7.95,PI/2,PI/2),
    ...arc(-48,-13.84,8.33,8.69,PI,PI/2)]
  patch(edge,lawn)
  // A cut turf edge, not a stone kerb. The broad north and south
  // gravel runs turn together but grow wider at the composing wing.
  for(const [j,a] of edge.entries()){
    const [x,z]=a,[X,Z]=edge[(j+1)%edge.length]
    const n=Math.ceil(Math.hypot(X-x,Z-z)/.76)
    const p=i=>[x+(X-x)*i/n,.014,z+(Z-z)*i/n]
    for(let i=0;i<n;i++)g.beam(...p(i),...p(i+1),.033,'#675635')
  }
  for(const k of [-1,1]){
    const z=k<0?-24.67:24.04
    path(toSurvey([[-9.73,k*3.3],[-9.73,k*16],[-11.45,k*21],[-15.7,z],
      [-53,z],[-57,k*20.4],[-59.45,k*14],[-59.45,0]]),3.63)
    const front=k<0?13.19:13.63
    patch([[5.11,k*6.63],[front,k*6.63],[front,38.41*k],[5.11,38.41*k]],lawn)
    patch([[front,6.5*k],[19.3,6.5*k],[k<0?14.35:16.2,k*38.55],[front,k*38.55]],surround)
  }
  for(const [z,width] of [[0,3.52],[-4.19,1.48],[4.19,1.48]])
    path(toSurvey([[8.71,z],[-10.29,z]]),width)
  patch([[5.28,-6.63],[19.19,-6.63],[19.19,6.63],[5.28,6.63]],gravel)
  oval(...at(pressPool.x,0),pressPool.r,pressPool.r,0,{colour:'#554d35',height:0,priority:4})
}

// Keep persistent dark foliage below the ankles of the larger plants.
// Old stools carry the density, the shorter ones break through to the
// lawn in uneven skirts. The outline follows the shears only locally.
function clump(s,x,z,w,d,h,count){
  const rand=random(treeSeed(x,z))
  oval(...at(x,z),w,d,-pressTurn,mould)
  for(let j=0;j<count;j++){
    const a=j*2.39996,r=Math.sqrt((j+.07)/count)
    const u=x+cos(a)*w*r,v=z+sin(a)*d*r
    const height=h*(1.08-.69*r*r)*(.68+rand()*.51)
    shrub(s,...at(u,v),height,{diameter:height>1.3?.28:0})
  }
}

function clipped(s,points,height,width,species='box'){
  laidHedge(s,toSurvey(points),height,{management:'formal',species,width})
}

// Minn, 1900. POX0109490 looking past the three tubs to a large
// broadleaf crown beyond the water. POX0109506 looking back at the
// conical specimen in front of the gate and a lower, darker group to
// its south. Species, exact stations and the hidden west bank inferred.
function garden(s){
  pressConifer(s,...at(-27.12,-4.08))
  for(const [x,z,height,kind,spread=1] of [
    [-52.47,-10.42,16.76,'lime',1.19],[-50.77,8.67,15.28,'beech'],
    [-52.46,1.16,9.21,'holly'],[-46.24,-16.81,11.1,'maple',.92],
    [-41.66,12.34,7.68,'yew',.84],[-46.95,15.76,9.87,'holly',.82],
    [-31.89,14.44,11.84,'willow',.89],[-21.29,15.95,7.95,'maple'],
    [-25.71,7.11,6.81,'holly',1.29],[-52.07,-3.58,12.77,'elm',.91],
    [-24.46,-14.41,6.98,'yew',.82],[-17.41,-15.09,7.66,'cedar',.54],
    [-35.49,-17.27,5.98,'holly',.87],[-16.97,8.02,5.41,'holly',.83]
  ])standard(s,...at(x,z),height,kind,{spread})
  for(const args of [
    [-51.76,-12.46,3.53,5.24,2.68,27],[-52.07,7.37,3.54,8.29,3.72,33],
    [-47.25,16.96,3.45,2.58,2.02,15],[-39.74,12.03,4.26,2.7,1.56,23],
    [-32.19,16.38,3.73,2.62,1.21,19],[-22.8,13.94,5.79,4.12,2.23,36],
    [-25.17,6.46,3.08,3.18,2.96,19],[-16.58,8.48,1.93,3.11,1.49,15],
    [-26.04,-4.49,3.98,2.85,2.58,21],[-21.29,-7.4,3.3,4.29,3.12,27],
    [-24.34,-14.19,3.6,3.76,1.86,28],[-34.35,-17.07,3.84,2.89,1.53,20],
    [-17.33,-15.67,2.32,3.67,1.37,18],[-43.81,-15.22,3.47,3.09,1.64,19]
  ])clump(s,...args)
  clipped(s,arc(-21.48,-7.64,3.62,4.86,-.81,2.35),.214,.29)
  clipped(s,arc(-22.67,13.51,6.19,5.28,.39,1.89),.31,.42)
  clipped(s,[[-54.79,-17.13],[-54.79,-8.17],[-54.25,-5.18]],.734,.649,'privet')
  // Ivy spills over the near rim in Minn's west view, leaving the
  // facing stone and waterline readable on the far bank.
  const rand=random(1900)
  for(const [a,turn] of [[1.03,1.34],[2.78,.76],[4.13,1.68]]){
    const rim=arc(pressPool.x,0,7.18,7.18,a,turn,Math.ceil(turn*10))
    clipped(s,rim,.417,.565,'ivy')
    for(const [x,z] of rim){
      const d=.27+.32*rand()
      shrub(s,...at(x+(x-pressPool.x)*d/7.18,z*(1+d/7.18)),.27+.35*rand())
    }
  }
}

// POX0109490, climber forked above the sill on the northern range and
// small plants right along the foot. Keep a break at each office door.
function walls(s,main){
  const north=placed(main,-38.65,-27.19,0,0)
  const p=64.94/17
  for(const i of [-4.5,2.5]){
    const x=p*i
    ivy(north,[[x,3.56,.027,.794,3.62],[x+.15,6.41,.039,.516,2.18],
      [x-1.54,4.796,.232,2.622,.586],[x-p,5.963,.047,.392,1.423],
      [x-.172,1.18,.058,1.319,1.173]])
  }
  const wall=placed(main,-6.18,0,-PI/2,0)
  for(const k of [-1,1]){
    ivy(wall,[[k*6.72,3.52,.017,.542,3.42],[k*9.71,5.977,.042,3.56,.616],
      [k*10.39,3.91,.276,.498,2.49],[k*13.17,1.027,.16,5.67,1.062]])
  }
  for(const [a,b] of [[-62.68,-40.87],[-36.58,-14.87]]){
    patch([[a,-27.18],[b,-27.18],[b,-26.56],[a,-26.56]],mould)
    for(let j=0;j<36;j++)shrub(s,...at(a+(b-a)*(j+.5)/36,-26.715),.83+.34*sin(j*2.01))
  }
}

// Minn POX0109468 from the south. Low planting in front of the screen
// and a large open interval to the pair of narrow crowns at the corner.
function walton(s,g){
  pressRail(g)
  for(const [x,z,height,kind,spread] of [[9.22,36.27,10.81,'lime',.78],
    [8.01,-36.82,18.12,'poplar',.83],[11.12,-32.21,16.47,'poplar',.68],
    [7.67,-35.71,8.04,'holly',.67]])standard(s,...at(x,z),height,kind,{spread})
  for(const k of [-1,1]){
    clipped(s,[[6.17,7.53*k],[6.17,25.7*k]],.611,.83,'privet')
    clump(s,9.81,31.31*k,1.72,2.31,1.75,12)
    clump(s,8.11,10.53*k,1.19,1.73,1.08,8)
  }
  clump(s,9.41,35.67,2.87,1.93,1.26,12)
  clump(s,9.59,-36.14,2.12,1.45,2.63,13)
}

export function pressGrounds(s,g,datum){
  drives(g)
  pool(datum(pressPool.x,0))
  walls(s,datum(2,0))
  garden(s)
  walton(s,g)
  const plant=(x,z,a)=>placed(datum(x,z),x,z,a,0)
  agave(plant(-16.37,-3.9,.87),.99,170)
  agave(plant(-16.74,-6.31,.316),1.229,176,true)
  agave(plant(-16.41,-8.83,-.5),.924,197)
  urn(plant(-17.28,-18.53,.2))
}
