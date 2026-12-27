import {Color} from 'three'
import {run,groundLevel} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {path,oval} from '../../landscape/cover.js'
import {farmlandV2} from '../../landscape/v2/parcels.js'
import {recordWalk} from '../../landscape/v2/groundRegion.js'
import {current} from '../../landscape/v2/season.js'
import {beechRoad} from '../../survey/burfordPastures.js'
import {fieldWall,clumps} from './fulbrookFieldsBanks.js'
import {gate} from './asthallWalls.js'

// 1913. Taunt POX0117523 (1886–96) shows a run of pale heaps
// between the metalled way and high thorn opposite a low wall.
// Probably road stone. The exact station on Fulbrook Hill is uncertain.
// Use the wider shoulder on the descent above Manor Farm (OS SP2412,
// 143). Let the heaps die into the grassy slope before the orchard.
function heaps(){
  const colours=['#998564','#a49276','#b6a688','#bcae90','#a19276'].map(c=>new Color(c))
  const edge=run(-26042,-6548,-26072.7,-6450)
  for(const [d,l,w,h] of [[26,1.31,.64,.27],[30.6,1.59,.54,.24],
    [36.5,1.28,.61,.29],[41.3,1.44,.59,.34],[48,1.27,.55,.25]]){
    const x=d-edge.w/2
    const f=run(...edge.survey(x-l,.35),...edge.survey(x+l,.35))
    const draw=mouldings(f,48)
    const rim=(i,r,y)=>{
      const a=i*Math.PI/6,u=l*r*Math.cos(a),v=w*r*Math.sin(a)
      return [u,groundLevel(f,u,v)+y,v]
    }
    for(let k=0;k<12;k++){
      const shoulder=i=>rim(i,.47,.69*h+.041*Math.sin(i*4.189+d))
      draw(colours[k%3],rim(k,1,-.04),rim(k+1,1,-.04),shoulder(k+1),shoulder(k))
      draw(colours[(k+2)%5],shoulder(k),shoulder(k+1),rim(0,0,h))
    }
    oval(...f.survey(0,0),l+.13,w+.15,-f.yaw,{colour:'#b09d78',height:0,priority:19})
  }
}

const beat={colour:'#9c8e65',height:.043*current.growth,priority:14}
const worn={colour:'#af9876',height:0,priority:18}

// East of the allotments the three long stone divisions come up
// against the south side of the lane. POX0164831 (Elford, May 1906)
// shows the thin flat beds and upright copings above Fulbrook school.
// At 199 splay the wall back off the metalling so a cart can turn in.
// Field entries, gate leaves, materials and headland widths inferred.
export function fulbrookPastures(g){
  heaps()
  const a=[-24763.2,-6465.96],b=[-24758.9,-6465.43]
  const c=[-24404,-6365.9],d=[-24401.7,-6363.1],e=[-24397.1,-6361.7]
  fieldWall([...beechRoad.slice(0,4),a],.85)
  gate(a,b,{height:1.07,reverse:true})
  fieldWall([b,...beechRoad.slice(4,8)],.94)
  fieldWall([c,d],1.06)
  gate(d,e,{height:1.11,piers:true,reverse:true})
  fieldWall([e,[-24394,-6363],...beechRoad.slice(11)],.97)
  farmlandV2(g,{parcels:[],paths:[],boundaries:[
    {id:'143',kind:'hedge',management:'overgrown',brush:-1,width:1.39,
      points:[[-26074,-6448],[-26064.6,-6477],[-26052,-6515],[-26040,-6553]],gaps:[]},
    {id:'199',kind:'hedge',management:'laid',brush:1,
      points:[...beechRoad.slice(7,10),c],gaps:[]}
  ]})
  const approach=[[-24394.9,-6368.5],[-24399.4,-6362.4],[-24403.2,-6355.3],[-24404,-6346]]
  recordWalk(approach,3.5,'cart')
  path(approach,3.5,beat)
  path([[-24760,-6471],[-24761,-6466],[-24762,-6459],[-24760,-6442]],3.73,beat)
  for(const k of [-1,1]){
    path(approach.map(([x,z],j)=>[x+k*(.61+.04*j),z+k*(.44-.12*j)]),.34,worn)
  }
  clumps([-24430,-6372],[-24406,-6365])
  clumps([-24393,-6360],[-24328,-6340],'corn')
}
