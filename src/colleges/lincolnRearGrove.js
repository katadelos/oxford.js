import {retain} from '../core/placement.js'
import {face,sides} from '../architecture/range.js'
import {reliefColour} from '../architecture/materials.js'
import {course} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {facetedBay,cantedPlan} from '../architecture/masonry/facetedBay.js'
import {gableFace} from '../architecture/gable.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {clipsham,trim,shade,light,drip,iron} from './lincolnRearFabric.js'

const limestone=reliefColour(clipsham),pale=reliefColour(trim,'ashlar')
const lip=[[-.023,-.102],[.085,-.102],[.09,-.091],[.09,-.076],[.122,-.051],[.126,-.051],
  [.126,-.045],[.131,-.045],[.131,-.051],[.157,-.051],[.161,-.047],[.161,.033],[.155,.039],[-.023,.082]]

// Lincoln College LC/CB/4/19 (Building News, 1882) and Clark,
// Lincoln College (1898), pl. VII. The pediments sit under blank
// gables, with a turned finial on the apex. The right-hand end is
// off Clark's plate. Its rake and the distant stacks are inferred.
export const groveSets=[-10.47,-4.32,-.64,5.89,9.27]
export function finial(f,y){
  revolve(f,pale,[[y-.112,.109],[y+.088,.103],[y+.122,.127],[y+.157,.127],[y+.171,.084],
    [y+.229,.051],[y+.281,.094],[y+.324,.112],[y+.387,.086],[y+.477,.022],[y+.526,.004]],
    {z:.005,steps:12,caps:true,creases:[1,2,3,4,5]})
}

export function groveRoof(f,depth,eaves,rise){
  const openings=[]
  for(const x of [-7.45,.77,8.43]){
    const g=retain(f,'grove-stack-'+x),width=2.157,z=-depth/2,h=eaves+rise
    const cut=roofStack(g,{x,z,width,depth:.759,flues:4,colour:limestone,base:h-1.67,shoulder:h-.66,
      sill:h+.317,top:h+2.49,pots:false,arcaded:true})
    openings.push({...cut,apron:.15,upstand:.199})
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*width/4
      revolve(g,limestone,[[h+2.762,.144],[h+2.806,.144],[h+2.848,.112],[h+3.021,.105],
        [h+3.048,.121],[h+3.079,.121],[h+3.079,.081],[h+3.013,.081]],{x:u,z,steps:12,creases:[4,5,6]})
      g.box(u,h+3.013,z,.14,.013,.14,'#463f32')
      g.flue(u,h+3.079,z)
    }
  }
  return openings
}

// POX0423121 (1987–89), below the replaced roof. A pendant and canted
// window to the left. The other stair has two landings, with the upper
// three-light between tall stops. The room strings die at the stone bays.
export function stairBay(front,{id,x,width,frontWidth,projection,base,top,west=false}){
  const g=face(front,x,0)
  front.part(id,{kind:'bay',x,width,y:(base+top)/2,height:top-base,projection,frontWidth})
  const plan=cantedPlan({width,frontWidth,projection})
  const bay=facetedBay(front,g,{id,base,top,plan,wall:clipsham,
    faces:['left','front','right'].map(name=>({id:id+'-'+name})),
    roof:west?{ridge:[[0,top+.131,0]],thickness:.037,colour:'#666869',out:.081}:
      {ridge:[[0,top+1.409,projection+.052],[0,top+1.409,0]],gable:true,thickness:.072,colour:'#874e3b',out:.052},
    support:west?{strips:[[[2.59,.19,.23],[2.64,.29,.37],[2.668,.31,.4]],
      [[2.713,.294,.407],[2.85,.635,.656],[3.011,.923,.908],[base,1,1]]]}:undefined})
  if(!west){
    const end=face(g,0,projection),rise=1.409
    gableFace(end,{base:top,eaves:top,rise,width,wall:clipsham})
    course(end,pale,[[-width/2-.091,top-.022,0],[0,top+rise+.069,0],[width/2+.091,top-.022,0]],
      [[-.18,-.074],[.13,-.074],[.13,-.042],[.157,-.032],[.157,.031],[-.18,.055]])
    finial(end,top+rise+.046)
  }
  bay.band(base+.042,trim,lip)
  bay.band(top-.034,trim,drip)
  bay.band(top-.26,trim,lip)
  for(const k of sides){
    const p=bay.leaves[1+k]
    if(west){
      light(p,'tier-1-light-1',0,5.132,1,1.91,.489,{grove:true})
    }else{
      light(p,'tier-1-light-1',0,4.37,1,1.258,.525,{grove:true,bars:false})
      light(p,'tier-2-light-1',0,6.848,1,1.485,.52,{grove:true,bars:false})
      const u=frontWidth/2-.128
      course(bay.front,pale,[[k*u-.124,6.001,0],[k*u+.124,6.001,0]],
        [[-.031,0],[.057,0],[.057,.081],[.093,.14],[.093,1.648],[.178,1.801],[.178,1.881],[-.031,1.881]])
      // Taper the bracket back to the bearing at the jamb.
      const a=k*(width/2-.224)
      course(front,limestone,[[x+a-.144,base-.577,0],[x+a+.144,base-.577,0]],
        [[-.04,0],[.097,0],[.115,.123],[.341,.231],[.455,.341],[.636,.426],[.669,.504],[.797,.521],[.797,.585],[-.04,.585]])
    }
  }
  if(west){
    light(bay.front,'tier-1-light-1',0,5.132,2,1.91,1.516,{grove:true})
    bay.band(3.688,shade,drip)
    for(const p of bay.leaves){
      const count=p===bay.front?2:1,w=p.w/count
      for(let i=0;i<count;i++){
        const u=(i-(count-1)/2)*w,r=w/2-.089
        const path=[[u-r,3.273,0],[u-r,3.565,0],[u+r,3.565,0],[u+r,3.273,0]]
        course(p,pale,path,[[-.024,0],[-.024,.044],[-.019,.049],[.019,.049],[.024,.044],[.024,0]],{up:[0,0,1]})
        p.ball(u,3.43,.02,.118,.133,.058,shade)
      }
    }
  }else{
    bay.band(3.537,trim,drip)
    bay.band(5.464,trim,lip)
    light(bay.front,'tier-1-light-1',0,4.37,3,1.258,1.835,{grove:true,bars:false})
    light(bay.front,'tier-2-light-1',0,6.848,3,1.485,1.757,{grove:true,bars:false})
  }
}

export function linkParapet(f){
  const g=retain(f,'link-rail')
  course(g,pale,[[-f.w/2,3.073,-.071],[f.w/2,3.073,-.071]],drip)
  for(let i=-5;i<=5;i++){
    const u=i*.202
    if(i%5===0){
      g.box(u,3.658,-.114,.183,.989,.181,clipsham)
      g.box(u,4.116,-.114,.208,.096,.209,trim)
      g.ball(u,4.245,-.114,.085,.097,.085,shade)
    }else{
      g.box(u,3.636,-.114,.027,.956,.024,iron)
      for(const y of [3.321,3.944])g.cyl(u,y,-.114,.027,.027,.041,iron,8)
    }
  }
  for(const y of [3.297,3.966,4.047])g.box(0,y,-.114,2.172,.046,.054,iron)
}
