import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {flashing} from '../architecture/roofs/rainwater.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {red,tile} from './norhamSite.js'
import {wall,rubbed,paint,lights} from './ladyMargaretNewMasonry.js'

const cover=material('tile',tile),clay=material('brick',red)
const boards=material('paint','#715648')

// A short flue above two oversailing courses, as seen against the sky
// in POX0089595. Four bores are legible on the garden breasts. Repeat
// that spacing on the two less certain stacks over the approach.
function chimney(s,x,z){
  const g=retain(face(s,x,z),'stack',800)
  const width=1.64,depth=.77,top=14.41
  const ring=y=>roofFootprint({width,depth}).map(([u,v])=>[u,y,v])
  g.box(0,12.45,0,width,3.92,depth,wall)
  for(const y of [13.865,14.219])course(g,rubbed,ring(y),[
    [-.009,0],[.032,0],[.037,.005],[.037,.069],[.062,.069],[.065,.073],
    [.065,.086],[.117,.086],[.123,.093],[.123,.152],[.115,.159],[-.009,.183]
  ],{loop:true,caps:false})
  course(g,material('render','#b69877'),ring(top),[[-.043,-.034],[.094,-.034],
    [.094,.002],[-.048,.066]],{loop:true,caps:false})
  g.box(0,top+.031,0,width-.084,.066,depth-.084,material('render','#b69877'))
  for(const u of [-.6,-.2,.2,.6]){
    revolve(g,clay,[[.055,.168],[.101,.168],[.115,.151],[.326,.132],
      [.336,.145],[.346,.152],[.399,.152],[.405,.146],[.405,.108],
      [.395,.104],[.077,.113]].map(([h,r])=>[top+h,r]),{
      x:u,steps:20,creases:[1,2,3,5,6,7,8,9],range:800})
    g.cyl(u,top+.078,0,.114,.114,.009,'#3c322b',20)
  }
  return {plan:roofFootprint({x,z,width,depth})}
}

// The end parapets return 340 mm. Cut both ridges against those two
// inner planes and turn the lead up across the common valley. A longer
// pitch on the garden side sheds beyond the fascia into the open trough.
export function newRoof(s,width,depth,eaves,ridge,axes){
  const end=width/2-.34,quarter=depth/4,fall=(ridge-eaves)/quarter
  const faces=[],wings=[],openings=[]
  for(const k of sides){
    const run=k>0?.13:-.34
    const at=(x,z,y)=>[x,y,k*z]
    for(const [z,y] of [[0,eaves],[2*quarter+run,eaves-run*fall]]){
      faces.push([at(-end,z,y),at(end,z,y),at(end,quarter,ridge),at(-end,quarter,ridge)])
    }
    openings.push({plan:roofFootprint({x:k*(end+.25),z:0,width:.5,depth:depth+1}),apron:.137})
  }
  // Thomas POX0316099. The little hips stand out past the attic
  // sashes. At the opposite side stop the roof behind the parapet.
  for(const x of axes){
    wings.push({x,z:4.854,y:10.586,width:2.996,depth:2.566,hip:[1.238,0],rise:.835,yaw:pi/2})
    const u=-depth/2+.34
    wings.push({x,z:u+1.31,y:10.79,width:2.62,depth:2.33,rise:.53,yaw:pi/2})
    s.box(x,(eaves+10.79)/2,u+1.214,2.33,10.79-eaves,2.428,wall)
    s.gable(x,10.79,u+1.31,2.62,.53,2.33,wall,pi/2)
  }
  for(const [x,z] of [[-6.4,2.81],[.02,2.81],[6.45,2.81],[6.45,-2.81],[-6.4,-2.81]])
    openings.push(chimney(s,x,z))
  roofPlanes(s,{wings,faces,openings,colour:cover,thickness:.092})
}

export function gardenEaves(f,width,axes){
  const rack=retain(f,'garden-eaves')
  rack.box(0,7.817,.052,width,.154,.171,boards)
  const lip=7.875
  eavesGutter(f,width,lip,.179)
  for(const x of [-8.34,-4.3,0,4.3,8.34])
    fallPipe(f,x,lip,groundLevel(f,x,.22),.179,.099)
  // The white block ends show in the Benson photograph. A pipe takes
  // the space between neighbouring sets. Keep its iron free of each end.
  for(const x of axes)for(let i=0;i<9;i++){
    const u=x+(i-4)*.451
    rack.box(u,7.702,.085,.096,.116,.211,paint)
    rack.box(u,7.639,.067,.084,.016,.146,paint)
  }
}

// The stair roof dies into *both* walls. Against the villa the chase
// rises on gault, against the new range on the back of a blind gable.
// The middle crest is well above the valley behind it. Pitch, chase
// spacing and the short run of gutter either side of the head inferred.
export function linkRoof(s,front,back,w,d,h){
  const rise=3.48,fall=rise/(d/2),end=d/2+.114
  const wings=[{y:h-.114*fall,width:w,depth:end*2,rise:rise+.114*fall},
    {y:9.033,x:0,z:2.67,width:3.856,depth:2.316,rise:1.184,yaw:pi/2}]
  const dormer=back.elevation('head',face(back,0,0),{width:2.12,base:h,top:9.03,skin:true,wall})
  dormer.box(0,(h+9.03)/2,-1.195,2.12,9.03-h,2.07,wall)
  lights(dormer,'high',0,8.19,1.36,.74,{use:'landing'})
  dormer.gable(0,9.03,-1.828,3.656,1.086,2.12,wall,pi/2)
  for(const k of sides){
    dormer.beam(k*1.158,9.003,.132,0,10.187,.132,.119,boards)
    dormer.beam(k*1.144,9.004,.195,0,10.178,.195,.031,paint)
    const side=face(s,k*w/2,0,-k*pi/2)
    const path=[[-d/2,h+.014,0],[0,h+rise+.014,0],[d/2,h+.014,0]]
    flashing(side,{path,step:.152,width:.141})
    // Cover the sloping leg of the soaker with the stepped chase.
    for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[u,v]=path[i]
      course(side,material('lead','#827e77'),[[a,b,0],[u,v,0]],
        [[-.008,0],[.155,0],[.155,.006],[.027,.013],[.021,.035],[.021,.11],[-.008,.11]])
    }
  }
  roofPlanes(s,{wings,colour:cover,thickness:.09})
  for(const f of [front,back]){
    const lip=h-.14
    f.box(0,h-.173,.057,w,.184,.157,boards)
    eavesGutter(f,w-.02,lip,.168)
    const x=w/2-.172
    fallPipe(f,x,lip,groundLevel(f,x,.246),.168,.116)
  }
}
