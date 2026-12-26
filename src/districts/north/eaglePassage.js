import {Color} from 'three'
import {recordFlag} from '../../survey/streetProfile.js'
import {world,angle} from '../../survey/southRoads.js'
import {mouldings} from '../../architecture/nearby.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,pi,sides} from '../../architecture/range.js'
import {depth,width,flagRise,apron,apronRise} from './eagleLevels.js'

const iron=material('iron','#332e28'),pine=material('wood','#64503c')
const lime=material('render','#ded3bb'),brick=material('brick','#decdb6')

// Surviving gate from the yard, Insall 3.13. Straight uprights with
// undulating infill below the lock rail. Leave room for the hinge knuckles
// as the whole leaf folds back against No 50's side of the passage.
function gate(f){
  const g=retain(face(f,-6.757,-.594,pi/2),'st-giles/49/gate')
  const foot=groundLevel(g,0,0)+flagRise+.056
  for(const x of [-.51,0,.51])g.box(x,foot+1.04,0,.032,2.08,.039,iron)
  for(const h of [.028,1.01,1.688,1.779])g.box(0,foot+h,0,1.052,.032,.036,iron)
  for(let i=-2;i<=2;i++){
    const x=i*.17
    if(i)g.box(x,foot+1.382,0,.018,.745,.017,iron)
    if(i%2){
      let a=x
      for(let j=1;j<=20;j++){
        const b=x+.045*Math.sin(j*pi/4)
        g.beam(a,foot+.038+.048*(j-1),0,b,foot+.038+.048*j,0,.016,iron)
        a=b
      }
    }else if(i)g.box(x,foot+.515,0,.018,.972,.018,iron)
    g.box(x,foot+1.857,0,.019,.182,.021,iron)
    g.cyl(x,foot+1.962,0,.003,.034,.116,iron,5)
  }
  for(const k of sides){
    for(const j of sides){
      g.beam(k*.255,foot+1.024,0,k*.255+j*.206,foot+1.354,0,.015,iron)
      g.beam(k*.255,foot+1.676,0,k*.255+j*.206,foot+1.354,0,.015,iron)
    }
    g.box(-.51,foot+1+k*.747,-.038,.093,.097,.065,iron)
    g.cyl(-.51,foot+1+k*.747,0,.031,.031,.152,iron,8)
  }
  g.box(.435,foot+1.086,.011,.139,.17,.041,iron)
  g.obstacle(0,0,1.06,.062)
}

function narrowDoor(front,x){
  const w=1.056,h=2.43
  const depth=front.aperture({x,base:-.095,top:h,width:w,part:'no-50-door'})
  front.part('no-50-door',{x,y:(h-.095)/2,z:-.158,width:w,height:h+.095,
    kind:'entrance',depth,leaf:'panelled',leafHeight:2.064,sill:-.095})
  const f=retain(face(front,x,0),'st-giles/49/no-50-door')
  for(const k of sides){
    f.box(k*.499,1.167,-.141,.061,2.533,.19,pine)
    f.box(k*.238,2.165,-.132,.434,.382,.036,material('glass','#586363'))
    for(const [y,H] of [[.422,.677],[1.4,.883]]){
      f.box(k*.226,y,-.124,.342,H,.037,'#71573a')
      f.box(k*.226,y,-.102,.296,H-.053,.022,'#53422f')
    }
  }
  f.box(0,.922,-.177,.942,2.108,.077,pine)
  f.box(0,2.167,-.133,.034,.419,.054,pine)
  for(const y of [1.955,2.397])f.box(0,y,-.129,.953,.076,.123,pine)
  f.box(0,-.17,-.041,1.061,.15,.72,'#bcae93')
  f.box(.379,.921,-.086,.076,.109,.046,iron)
  f.ball(.379,.921,-.05,.047,.047,.046,'#a5814c')
}

export function passage(f,front){
  const x=-6.26+width/2,w=width-6.81
  front.aperture({x,width:1.1,top:2.59,part:'passage'})
  front.part('passage',{x,y:1.2,z:0,width:1.1,height:2.78,kind:'passage'})
  narrowDoor(front,width/2-7.715)
  f.box(-6.81-w/2,1.17,-(depth+.32)/2,w,3.18,depth-.32,brick)
  f.block(-6.81-w/2,-depth/2,w,depth)
  // Timber and brick on the south, painted brick with the closed G5
  // stair-lobby door opposite. The main door of the pub is on St Giles.
  const p=retain(face(f,-6.81,-depth/2,pi/2),'st-giles/49/passage')
  for(const y of [.146,1.793,2.39])p.box(0,y,.011,depth-.64,.086,.038,pine)
  for(const z of [.43,1.64,2.94,4.11,5.29,6.24])p.box(z-depth/2,1.21,.012,.095,2.76,.047,pine)
  f.box(-6.26,2.745,-depth/2,1.1,.31,depth,lime)
  for(const z of [-.35,-3.14,-6.27])f.box(-6.26,2.554,z,1.1,.09,.147,pine)
  const paving=['#a49b8b','#b7ae9e','#aca18e']
  for(let i=0;i<11;i++){
    const dz=depth/11,z=-(i+.5)*dz
    const y=groundLevel(f,-6.26,z)+flagRise
    f.box(-6.26,y-.061,z,1.1,.122,dz-.006,paving[i%3])
  }
  gate(f)
}

export function stairWall(model,f){
  const side=model.elevation('lane',face(f,-5.71,-depth/2,-pi/2),
    {width:depth,top:2.76,wall:brick})
  const x=depth/2-3.90
  for(const [a,b] of [[-depth/2,x-.46],[x+.46,depth/2-.32]]){
    side.box((a+b)/2,1.17,-.13,b-a,3.18,.26,brick)
    side.box((a+b)/2,1.17,-.27,b-a,3.18,.02,lime)
  }
  side.box(x,2.392,-.14,.92,.736,.28,brick)
  side.box(x,-.21,-.14,.92,.42,.28,'#bfb394')
  const p=retain(side,'st-giles/49/stair-door')
  side.part('stair-door',{kind:'entrance',x,y:1.012,z:-.10,width:.92,height:2.024,
    leafHeight:1.96,leaf:'boarded',sill:0,depth:-.10})
  for(const k of sides)p.box(x+k*.429,1.012,-.139,.062,2.024,.282,pine)
  p.box(x,1.992,-.136,.796,.066,.28,pine)
  for(let i=-3;i<=3;i++)p.box(x+i*.114,.98,-.13,.112,1.96,.062,'#514332')
  for(const y of [.26,1.657])p.box(x+.166,y,-.096,.464,.039,.015,iron)
  p.box(x-.321,.957,-.084,.108,.139,.043,iron)
  p.ball(x-.321,.964,-.037,.034,.034,.031,'#a08a58')
  f.obstacle(-5.57,-depth/2,.28,depth)
}

// Pl. 2.22. Flags from the doorstep to the existing pavement. Meet
// the angled street course with three diminishing rows of cut stone.
export function approach(f){
  const draw=mouldings(f,640),line=[f.survey(-width,0),f.survey(0,0)]
  const flags=['#b0a490','#b9ae97','#b4a792','#bbae99'].map(t=>new Color(t))
  const side=new Color('#8e816e'),sink=([x,y,z])=>[x,y-.143,z]
  function corner(x,t){
    const z=t*apron(x)
    return [x,groundLevel(f,x,z)+apronRise(x,z),z]
  }
  for(let j=0;j<3;j++)for(let i=0;i<8+j%2;i++){
    const a=Math.max(-width,width*((i-j%2*.5)/8-1))+.004
    const b=Math.min(0,width*((i+1-j%2*.5)/8-1))-.004
    const low=j/3+.0015,high=(j+1)/3-.0015
    const row=[corner(a,low),corner(a,high),corner(b,high),corner(b,low)]
    draw(flags[(i+2*j)%4],...row)
    for(const [k,u] of row.entries()){
      const v=row[(k+1)%4]
      draw(side,u,v,sink(v),sink(u))
    }
    const x=(a+b)/2
    recordFlag?.(...world(...f.survey(x,apron(x)*(j+.5)/3)),f.yaw-angle,b-a,apron(x)/3,0,line)
  }
}
