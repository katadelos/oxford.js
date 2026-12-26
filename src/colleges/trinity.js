import {Color} from 'three'
import {placed} from '../core/placement.js'
import {world,angle} from '../survey/southRoads.js'
import {layFlag} from '../survey/streetProfile.js'
import {heightAt} from '../landscape/terrain.js'
import {parcel,lawn,path,gravel} from '../landscape/cover.js'
import {tree,shrub} from '../landscape/trees.js'
import {material} from '../architecture/materials.js'
import {run,face,passage,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {carving} from '../architecture/ornament/relief.js'
import {mouldings} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {broadGate} from './trinityGate.js'
import {trinityCottages} from './trinityCottages.js'
import {trinityChapel} from './trinityChapel.js'
import {trinityGarden} from './trinityGarden.js'
import {durham} from './trinityCourts.js'
import {jackson} from './trinityJackson.js'

const rubble=material('rubble','#ac9677'),stone='#cfba95'
function wall(...points){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i])
    f.box(0,.96,0,f.w+.08,3.74,.47,rubble)
    f.block(0,0,f.w,.47)
    course(f,new Color(stone),[[-f.w/2-.04,2.8,0],[f.w/2+.04,2.8,0]],
      [[-.32,0],[.32,0],[.32,.106],[0,.223],[-.32,.106]])
  }
}
function wicket(id,a,b){
  const p=run(...a,...b)
  const model=building(p,{id,width:p.w,period:1910,depth:.55,eaves:3.04,wall:rubble,
    source:'HE 1001111, POX0097990. OS 25-inch.',inferred:'Door width, arch rise and garden side.'})
  passage(p,.55,3.04,.687,1.956,.324,stone)
  model.part('door',{kind:'passage',x:0,y:1.14,width:1.374,height:2.28})
  p.box(0,3.08,-.275,p.w+.12,.135,.72,stone)
  const leaf=face(p,-.619,-.77,pi/2)
  leaf.obstacle(0,0,1.36,.089)
  for(let i=-4;i<=4;i++)leaf.box(i*.15,1.07,0,.146,2.14,.08,'#503b29')
  for(const y of [.24,1.77])leaf.box(0,y,.052,1.29,.068,.027,'#282522')
}
// HE 1001111, POX0340348 and the East-facing Taunt POX0098122.
// Keep the octagon off the line of the two arches. Flags follow grade.
function paving(m){
  const corners=[[-3.25,-4.96],[18.985,-4.96],[18.985,-26.715],[-3.25,-26.715]].map(p=>m.survey(...p))
  parcel(corners,{...gravel,colour:'#b8a991'})
  const q=mouldings(m,540),buff=['#c2b295','#baa989','#ccba9e'].map(x=>new Color(x))
  const pt=(x,z,h)=>[x,heightAt(...world(...m.survey(x,z)))-m.datum+h,z]
  const ring=(r,i,h)=>pt(7.88+r*Math.cos(pi*(i+.5)/4),-15.84+r*Math.sin(pi*(i+.5)/4),h)
  for(let i=0;i<8;i++){
    q(buff[1],ring(7.46,i,.02),ring(7.46,i+1,.02),ring(7.46,i+1,.198),ring(7.46,i,.198))
    q(buff[2],ring(7.46,i,.198),ring(7.46,i+1,.198),ring(7.14,i+1,.198),ring(7.14,i,.198))
    q(new Color('#718447'),ring(7.14,i,.172),ring(7.14,i+1,.172),pt(7.88,-15.84,.172))
  }
  for(let i=0;i<29;i++)for(let j=0;j<4;j++){
    const x=(j-2)*.544,z=-26.715+i*1.095
    q(buff[(i+j)%3],pt(x,z,.054),pt(x,z+1.086,.054),pt(x+.534,z+1.086,.054),pt(x+.534,z,.054))
    layFlag(...world(...m.survey(x+.267,z+.543)),m.yaw-angle,.534,1.086,0,corners)
  }
  path([m.survey(0,-15.84),m.survey(0,-26.715)],2.22)
  path([m.survey(16,-15.84),m.survey(29,-15.84)],1.79)
}
// The damaged Michael from New College in the NW corner of the
// President's Garden. Trinity, The Afterlife of Statues, and Graham
// POX0644138. Extent of erosion in 1910 uncertain. Leave the face lost.
function michael(){
  const s=run(384.78,-70.43,386.07,-70.88)
  const model=building(s,{id:'trinity/michael',period:1910,width:s.w,depth:.6,eaves:3.52,wall:rubble,
    source:'POX0644138. Trinity College, The Afterlife of Statues.',inferred:'Condition and niche station.'})
  const f=model.elevation('niche',s)
  f.part('fragment',{kind:'statue',x:0,y:1.64,width:.86,height:2.23})
  f.box(0,1.62,-.36,1.21,3.18,.31,'#685e4f')
  f.box(0,.18,0,1.38,.88,.86,rubble)
  f.obstacle(0,0,1.38,.86)
  const c='#998d77'
  for(const k of [-1,1]){
    f.box(k*.546,1.65,0,.19,2.59,.54,rubble)
    f.beam(k*.56,2.81,.16,0,3.69,.16,.158,c)
    f.cyl(k*.546,3.09,.033,.016,.134,.51,c,6)
    f.box(k*.546,2.78,0,.249,.11,.61,stone)
  }
  f.gable(0,2.85,-.153,.49,.82,1.13,rubble,pi/2)
  const g=carving(f,{colour:c,range:280})
  g.oval(0,3.78,.155,.096,.184,.102)
  for(const k of [-1,1]){
    g.tube([[k*.535,2.74,.239],[k*.43,2.99,.239],[k*.21,3.12,.239],[0,3.17,.239]],.048)
    g.oval(k*.346,3.051,.241,.048,.087,.068)
  }
  g.oval(.049,1.89,-.087,.297,.584,.241)
  g.oval(-.061,2.435,.036,.137,.167,.151,7)
  g.tube([[.119,2.17,.053],[.198,2.07,.151],[.106,1.84,.209],[-.109,1.656,.253]],.116,
    {scale:t=>1.15-.46*t,caps:true})
  g.tube([[-.08,2.09,.046],[-.21,2.137,.158],[-.301,2.219,.159]],.081,{caps:true})
  g.tube([[.163,1.516,.05],[-.062,1.344,.196],[-.234,1.113,.209],[-.129,.629,.051]],.124,
    {scale:t=>1.22-.62*t,caps:true})
  g.oval(-.218,1.108,.207,.127,.137,.121)
  g.tube([[.152,1.439,-.043],[.176,1.13,.012],[.212,.548,.048]],.104,{caps:true})
}
function grounds(s,m){
  paving(m)
  wall([378.59,2.9],[373,-15.4],[371.44,-20.03])
  wicket('trinity/fellows-door',[371.44,-20.03],[370.45,-23.03])
  wall([370.45,-23.03],[368.17,-29.56])
  wall([373,-15.4],[360.4,-14.5],[355.2,-27.61])
  wicket('trinity/chapel-return',[394.59,-41.07],[399.78,-40.23])
  wall([417.06,-54.59],[415,-63.48])
  wicket('trinity/president-door',[415,-63.48],[414.16,-67.24])
  wall([414.16,-67.24],[411.4,-80.05],[384.7,-70.91])
  michael()
  parcel([[384.7,-70.91],[411.4,-80.05],[417.06,-54.59],[393,-50.92]],lawn)
  path([[388.54,-61.1],[402,-65],[414.6,-65.36],[419,-67]],1.54)
  for(let i=0;i<11;i++)shrub(s,396+i*1.79,-54-i*.44,1.13)
  parcel([[369,-30],[419,-45],[428.55,-41.35],[440.43,8.81],[437,24],[398,36],[378.59,2.9]],lawn)
  path([[399.01,41],[382.04,-15.73],[375.13,-24.27],[370,-35.9]],4.62)
  path([[375.13,-24.27],[398,-36.31],[414,-36.94],[420,-38.55],[423.34,-42.08],[425,-46]],3.39)
  path([[424.24,-40.84],[435.65,7.97],[392.48,18.39]],3.24)
  path([[435.65,7.97],[439.96,21.15],[421,20.88],[414.1,21.91],[410.54,29.96],[396,31.96]],2.57)
  for(const [x,z,h] of [[394,-17,10.3],[411,-21,7.1],[416,-6,7.6],[402,12,7.5],[426,8,6.2],[406,28,6.42],[362,-23,8.2],[356,-21,5.1]])tree(s,x,z,h)
}
export function trinity(s){
  const m=placed(s.level(370,-53),370,-35.9,.406,0)
  trinityChapel(s)
  durham(m)
  trinityGarden(s)
  jackson()
  trinityCottages()
  broadGate()
  grounds(s,m)
}
