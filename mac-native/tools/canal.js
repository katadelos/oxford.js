// Bake the same timber, iron, hull and horse meshes as the browser.
// Keep the pivots and route chainage separate for the native lock keeper.
import * as T from 'three'
import {canalTraffic} from '../../src/water/canalRoutes.js'
import {workingLock} from '../../src/water/canalLocks.js'
import {narrowboat,osneyBoat,unloadingBoat} from '../../src/water/narrowboat.js'
import {berth,canalLevel} from '../../src/water/valley.js'
import {osneyPool} from '../../src/water/thamesLevels.js'
import {halfLength,halfWidth} from '../../src/survey/lockSites.js'
import {world,angle} from '../../src/survey/southRoads.js'
import {tow as jerichoTow,hayfieldTow} from '../../src/survey/canalSurvey.js'
import {towpath} from '../../src/survey/canalBanks.js'
import {towHorse} from '../../src/water/towHorse.js'
import {stride} from '../../src/activity/horse.js'
import {character,boatman} from '../../src/activity/people/palette.js'
import {tiller,walk} from '../../src/activity/people/rig.js'
import {figurePose} from './people.js'
import {horseFrame,livery} from './vehicles.js'

async function team(actors){
  const horse=towHorse(),{geometry,skeleton}=horse.mesh
  const paint=await livery(),colours=paint(geometry.attributes)
  const rows=new Float32Array(skeleton.bones.length*12)
  for(let i=0;i<12;i++){
    const travel=stride*i/12
    horse.pose(travel/1.57,travel,1.57,()=>0)
    for(const [index,bone] of skeleton.bones.entries()){
      const m=bone.matrix.elements
      for(let j=0;j<12;j++)rows[index*12+j]=m[(j>>2)+4*(j%4)]
    }
    actors.pose('tow horse',horseFrame({geometry,horsePose:{rows}},colours))
    actors.pose('tow driver',figurePose(character(1371,boatman),walk,i/12))
  }
  const rope=new T.Mesh(new T.CylinderGeometry(.008,.008,2,7,1,true),new T.MeshLambertMaterial({color:0xa48b63}))
  actors.pose('tow line',rope)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)
    actors.pose('tiller-'+j,figurePose(character(371+j,boatman),tiller,i/6))
}

export async function canal(actors,write){
  const {routes,locks}=canalTraffic(),colours=['#275848','#973e30','#324c66','#653839']
  for(const [i,colour] of colours.entries())for(const load of [0,1]){
    const hull=new T.Group()
    narrowboat(hull,colour,!!load,true)
    actors.pose('canal-'+(i*2+load),hull)
  }
  // The tail leaf extends below the lower pound, so keep each site's
  // actual depth. The head leaves and the ironwork are identical.
  for(const [i,lock] of locks.entries()){
    const scene=new T.Group()
    workingLock(scene,lock,new T.MeshBasicMaterial())
    const detail=scene.children[0].children.find(child=>child.isLOD)
    const [head,tail,racks]=detail.levels[0].object.children
    const paddles=tail.children.at(-1)
    if(!paddles.isGroup)throw Error('Missing paddle hinge at '+lock.site.name)
    paddles.removeFromParent()
    function pivot(name,part){
      part.removeFromParent()
      part.position.setScalar(0)
      actors.pose(name,part)
    }
    pivot('tail-'+lock.site.number,tail)
    if(!i){
      pivot('lock head',head)
      pivot('lock racks',racks)
      pivot('lock paddles',paddles)
    }
  }
  await team(actors)
  function stationary([a,b,yaw],water){
    const [x,z]=world(a,b)
    return {x,z,yaw:yaw-angle,water}
  }
  const chart={
    halfLength,halfWidth,stride,
    moored:[stationary(osneyBoat,osneyPool),stationary(unloadingBoat(berth),canalLevel)],
    paths:[towpath,jerichoTow,hayfieldTow].map(line=>line.map(([a,b])=>world(a,b))),
    routes:routes.map(r=>({
      level:r.position({s:0,side:0,direction:1}).y,
      line:r.line.map(({a,b,width,s})=>[...world(a,b),width,s]),
      locks:r.locks.map(({site,distance,boat})=>{
        const [x,z]=world(site.a,site.b)
        return {number:site.number,name:site.name,x,z,axis:site.angle+angle,high:site.high,low:site.low,
          distance,boat:r.boats.indexOf(boat)}
      }),
      boats:r.boats.map(({s,direction,pace})=>({s,direction,pace}))
    }))
  }
  await write('canal.json',JSON.stringify(chart))
  console.log(locks.length,'locks,',routes.reduce((sum,r)=>sum+r.boats.length,0),'working narrowboats')
}
