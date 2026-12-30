import {facingDepth} from '../core/facade.js'
import {material,reliefColour} from '../architecture/materials.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {face,pi,sides} from '../architecture/range.js'
import {wallOpening} from '../architecture/masonry/deepOpening.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {course} from '../architecture/geometry/moulding.js'
import {costs} from '../core/inspection.js'

const terracotta=reliefColour('#9f6047','brick'),rubber=reliefColour('#884635','brick')
const stone=material('ashlar','#cdb996'),dress=reliefColour(stone),bed=reliefColour('#96816b','render')
const spring=1.73,r=1.64,base=-1.3,crown=spring+r
const joint=[[.003,-.23],[.003,-.128],[.014,-.113],[.034,-.094],[.051,-.085],
  [.146,-.085],[.146,.045],[.339,.045],[.339,-.23]]
const inner=[[-.001,-.23],[-.001,-.114],[.007,-.094],[.025,-.078],[.045,-.071],
  [.061,-.071],[.064,-.074],[.069,-.074],[.073,-.067],[.141,-.067],[.141,-.23]]
const outer=[[.14,-.074],[.14,.031],[.151,.051],[.157,.055],[.16,.052],[.167,.052],
  [.171,.058],[.34,.058],[.347,.051],[.347,-.074]]
const semicircle=radius=>samples(96,t=>{
  const a=pi*(t-.5)
  return [Math.sin(a)*radius,spring+Math.cos(a)*radius]
})

// Walton Street, looking in from the carriageway, Google March 2026
// jd5G4M9141TT2Rq_xQA3mQ. Two receding orders of red brick. The
// pale headers follow the outer ring. The dark bearing for the oriel
// rises directly over the crown. The inner order turns bodily into
// the passage. Joint widths and rear inferred.
function arch(f,front){
  function courses(count,section,palette){
    const row=a=>section.map(([d,z])=>[(r+d)*Math.sin(a),spring+(r+d)*Math.cos(a),z])
    for(let j=0;j<count;j++){
      const a=pi*(j/count-.5)+.0017,b=pi*((j+1)/count-.5)-.0017
      loft(f,palette(j),[row(a),row((a+b)/2),row(b)],{smooth:false,caps:true})
    }
  }
  // The two lips close over a recessed joint. On the soffit the
  // returned brick ends meet the throat 223 mm back from the face.
  const ring=semicircle(r).reverse().map(([x,y])=>[x,y,0])
  sweep(f,bed,ring,joint,{up:[0,0,1],closed:true,caps:true})
  courses(69,inner,i=>i%2?rubber:terracotta)
  courses(75,outer,i=>front&&Math.abs(i-37)%8===0&&i!==37?dress:terracotta)
  // Carry the two setbacks down the jambs with the same little quirk.
  for(const k of sides){
    const a=k*r
    const row=(section,y)=>section.map(([d,z])=>[k*(r+d),y,z])
    loft(f,bed,[row(joint,base),row(joint,spring)],{smooth:false})
    for(const [section,finish] of [[inner,rubber],[outer,terracotta]]){
      for(let j=0;j<26;j++){
        const y=spring-.075*(j+1)
        loft(f,finish,[row(section,y+.003),row(section,y+.072)],{smooth:false,caps:true})
      }
    }
    for(const [y,h] of [[.42,.112],[1.12,.146],[spring-.078,.156]]){
      const x=k*(r+.57)
      const path=[[x,y,-.012],[x,y,.047],[a+k*.139,y,.047],[a+k*.139,y,-.067],
        [a,y,-.067],[a,y,-.233]]
      course(f,dress,k<0?path:path.reverse(),[[-.024,-h/2],[.012,-h/2],
        [.019,.005-h/2],[.019,h/2-.007],[.012,h/2],[-.024,h/2]])
    }
    if(!front)continue
    const u=k*(r+.56)
    // Narrow weathered pedestal and foliate springer. Relief modelled
    // as recurved lobes. The details inside the bosses cannot be read.
    f.box(u,spring+.14,.051,.285,.309,.153,stone)
    f.box(u,spring+.602,.021,.143,.634,.086,stone)
    f.box(u,spring+.925,.043,.196,.096,.128,stone)
    f.cyl(u,spring+.975,.083,.086,.086,.069,stone,18,0,pi/2)
    f.cyl(u,spring+.975,.117,.055,.055,.013,'#7d6b53',18,0,pi/2)
    for(let i=0;i<6;i++){
      const a=i*pi/3
      const path=samples(9,t=>{
        const v=.035+t*.092,b=a+.42*t
        return [u+v*Math.cos(b),spring+.14+v*Math.sin(b),.157+.033*Math.sin(t*pi)]
      })
      sweep(f,dress,path,[[-.035,-.041],[-.028,.007],[-.011,.021],[0,.008],[.011,.021],[.028,.007],[.035,-.041]],
        {up:[0,0,1],scale:t=>.48+.49*Math.sin(t*pi),closed:true,caps:true})
    }
    f.ball(u,spring+.14,.174,.043,.043,.034,stone)
    // The two low returns below the springer step out onto the drive.
    f.box(u,.053,.403,.28,.99,.794,material('brick','#8e4937'))
    course(f,dress,[[u-.166,.54,-.017],[u-.166,.54,.829],[u+.166,.54,.829],[u+.166,.54,-.017]],
      [[-.166,-.025],[.012,-.025],[.021,-.018],[.021,.059],[-.042,.092],[-.166,.092]])
    f.obstacle(u,.405,.28,.8)
  }
  if(front){
    const key=reliefColour('#816c54','ashlar')
    loft(f,key,[[crown+.025,.108,.063],[crown+.078,.13,.078],[crown+.122,.13,.129],
      [crown+.146,.158,.134],[3.721,.192,.149],[3.755,.214,.162],[3.78,.214,.162]]
      .map(([y,w,z])=>[[-w,y,-.01],[-w,y,z-.04],[-w+.04,y,z],[w-.04,y,z],[w,y,z-.04],[w,y,-.01]]),
      {smooth:false,caps:true})
    const tip=samples(18,t=>[.073*Math.sin(2*pi*t),3.601+.092*Math.cos(2*pi*t),.144],true)
    sweep(f,dress,tip,[[-.013,-.022],[0,.009],[.013,-.022]],{up:[0,0,1],closed:true,loop:true})
  }
}

// Keep the crossed passage in the OS north sheet open at both ends.
// The two imposts share a single spring and soffit. A deeper inner
// barrel and transverse brick ribs are conjectural beyond the mouths.
export function waltonPassage(model,s,{depth,eaves,wall}){
  const top=crown+.374
  const cut=d=>[[-d,base],...semicircle(d),[d,base]]
  const mouth=cut(r+.14),reveal=cut(r),inside=cut(r+.073)
  const g=costs?costs.part(s,'passage'):s
  wallOpening(g,{width:s.w,base,depth,top,front:wall,back:wall,lining:bed,endCaps:false,
    layers:[{depth:0,cut:mouth},{depth:.134,cut:mouth},{depth:.14,cut:reveal},
      {depth:.23,cut:reveal},{depth:.36,cut:inside},{depth:depth-.36,cut:inside},
      {depth:depth-.23,cut:reveal},{depth:depth-.14,cut:reveal},
      {depth:depth-.134,cut:mouth},{depth,cut:mouth}]})
  const brick=masonryFaces(g,wall)
  for(const k of sides){
    const x=k*(r+.072)
    const left=k<0?.36-depth:-.36,right=k<0?-.36:.36-depth
    brick([x,base,left],[x,spring,left],[x,spring,right],[x,base,right])
    const side=face(g,x,-depth/2,-k*pi/2)
    const length=depth-.72
    side.box(0,.086,.032,length,1.004,.079,wall)
    for(const y of [.611,spring-.078])course(side,dress,[[-length/2,y,0],[length/2,y,0]],
      [[-.017,-.065],[.081,-.065],[.086,-.058],[.086,.026],[.024,.061],[-.017,.061]])
    const width=s.w/2-r
    s.block(k*(r+width/2),-depth/2,width,depth)
  }
  const ribs=inside.slice(1,-1)
  // Mortar beds divide the barrel lengthwise. Stop the exposed
  // returns of each transverse order at the same spring course.
  for(let i=1;i<ribs.length;i++){
    const ends=[ribs[i-1],ribs[i]].map(([x,y])=>[x*.997,spring+(y-spring)*.997])
    const [a,b]=ends
    brick([...b,-.36],[...a,-.36],[...a,.36-depth],[...b,.36-depth])
  }
  ribs.reverse()
  for(const z of [-.437,-depth/2,.437-depth]){
    sweep(g,rubber,ribs.map(([x,y])=>[x,y,z]),[[.004,-.079],[.004,.079],[-.054,.079],
      [-.066,.067],[-.066,.057],[-.061,.053],[-.061,.046],[-.067,.042],
      [-.067,-.066],[-.054,-.079]],{up:[0,0,1],closed:true,caps:true})
  }
  s.box(0,(top+eaves)/2,-depth/2,s.w,eaves-top,depth-2*facingDepth,wall)
  return [s,face(s,0,-depth,pi)].map((plane,i)=>{
    const f=model.elevation(i?'court':'front',plane,{base:top,skin:true})
    f.part('passage',{kind:'passage',x:0,y:crown/2,z:-depth/2,width:2*r,height:crown,
      spring,rise:r,depth,intrados:reveal.slice(1,-1)})
    arch(costs?costs.part(f,'passage'):f,!i)
    return f
  })
}
