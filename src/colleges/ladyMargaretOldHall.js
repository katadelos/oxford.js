import {sash,gault} from './ladyMargaretOldSash.js'
import {doorAxis,porchWidth,end,porch} from './ladyMargaretOldPorch.js'
import {eaves,ridge,slate,pitchAt,rakes,rainwater,finishRoof} from './ladyMargaretOldRoof.js'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {reliefColour} from '../architecture/materials.js'
import {gableFace} from '../architecture/gable.js'
import {bayRange} from '../architecture/masonry/bayRange.js'
import {course} from '../architecture/geometry/moulding.js'
import {loft,sweep} from '../architecture/geometry/surfaces.js'
import {facingDepth as leaf} from '../core/facade.js'

const brick=reliefColour('#baa589','brick'),lead=reliefColour('#747576','lead')
const base=-1.4
const floors=[[-.39,1.43],[1.93,2.35],[5.51,1.87]]
const courses=[1.38,4.85,8.24]
const cant=[[-2.52,0],[-1.43,1.235],[1.43,1.235],[2.52,0]]

// POX0025206 (1993) resolves four sashes per tier through the basement.
// The courses mitre round both splays. The uppermost oversails a row
// of projecting headers, below the shallow lead cap. Treat all four
// lights as one room on each floor. The basement use is a choice.
function gardenBay(model,f){
  const top=8.53
  f.part('canted',{kind:'bay',x:0,y:(base+top)/2,width:5.04,height:top-base,
    projection:1.235,frontWidth:2.86,lights:2,returnLights:1})
  const station=f.survey(0,cant[1][1])
  const {back,atDepth}=bayRange(model,f,cant,top,(g,j)=>{
    const shift=(cant[j][0]+cant[j+1][0])/2,turn=Math.abs(g.yaw-f.yaw)
    for(const [i,[s,h]] of floors.entries()){
      if(j===1)for(const k of sides)sash(g,'pair-'+i+'-'+(k+1)/2,k*.695,s,h,1.01,
        {station,shift:k*.695})
      else sash(g,'return-'+i,0,s,h,.916,{station,shift,turn})
    }
    const n=Math.round(g.w/.19)
    for(const y of [4.85,8.24])for(let i=0;i<n;i++)
      g.box(g.w*((i+.5)/n-.5),y-.126,.021,.093,.109,.069,gault)
  },{id:'garden-cant',previous:[-2.99,0],next:[2.99,0]})
  loft(f,brick,[base,top].map(y=>back.map(([x,z])=>[x,y,z])),{caps:true,smooth:false})
  // Carry the apron to the wall, turning the front edge down and
  // hemming it underneath. Set both standing rolls out to the splays.
  // Project the mitres back onto the actual wall, rather than the
  // parallel face of the oversailing course.
  function abut(out){
    const plan=atDepth(-out)
    for(const i of [0,3]){
      const [x,z]=plan[i],[u,v]=plan[i===0?1:2]
      plan[i]=[x-z*(u-x)/(v-z),0]
    }
    return plan
  }
  const rim=abut(.105)
  const deck=(x,z,h=0)=>[x,top+.05-.031*z+h,z]
  loft(f,reliefColour('#786b56','wood'),[rim.map(([x,z])=>[x,top-.03,z]),rim.map(([x,z])=>deck(x,z))],
    {smooth:false,caps:true})
  const sheet=abut(.123)
  loft(f,lead,[0,.012].map(h=>sheet.map(([x,z])=>deck(x,z,h))),
    {smooth:false,caps:true})
  course(f,lead,rim.map(([x,z])=>deck(x,z)),
    [[-.046,-.074],[-.024,-.074],[-.024,-.066],[-.005,-.066],[-.005,.004],
      [.016,.004],[.021,-.005],[.021,-.079],[.016,-.085],[-.046,-.085]])
  for(const k of sides)sweep(f,lead,[deck(k*1.43,.088),deck(k*1.43,sheet[1][1])],[
    [-.029,.009],[-.023,.015],[-.018,.036],[-.012,.042],[.012,.042],
    [.018,.036],[.023,.015],[.029,.009]],{closed:true,caps:true})
  course(f,lead,[[sheet[0][0],top,0],[sheet[3][0],top,0]],
    [[-.014,.134],[.005,.134],[.012,.086],[.09,.068],[.09,.057],[0,.062]])
  rainwater(f,-2.739,.389,-2.763)
  f.footprintPolygon(cant)
  f.obstacle(0,.6175,2.86,1.235)
  for(const k of sides)f.obstacle(k*1.94,.588,1.64,.09,k*Math.atan2(1.235,1.09))
}

export function oldHall(p){
  const left=doorAxis-porchWidth/2,right=doorAxis+porchWidth/2
  const gardenCant=cant.map(([x,z])=>[x-4.11,z+6.15])
  const model=building(face(p,0,-6.15,pi),{
    id:'lady-margaret/old-hall',width:14.2,depth:12.3,base,eaves,wall:gault,
    period:1898,roof:{cover:slate,rise:ridge-eaves},
    source:'HE 1046698, POX0089595, POX0316099, POX0423112, POX0025206, Benson facing p.47, LMH Brown Book 2019 pp. cover and 46',
    inferred:'Recesses, end openings, steps, roof pitches, stack sections and concealed joinery estimated from the views.',
    outline:[[-7.1,-5.16],[-2.84,-5.16],[-2.84,-4.65],
      [left,-4.65],[left,-4.65-end],[right,-4.65-end],[right,-4.65],[1.52,-4.65],[1.52,-6.15],
      [7.1,-6.15],[7.1,6.15],...gardenCant.slice().reverse(),
      [-7.1,6.15]].map(q=>p.survey(...q))
  })
  // The long ridge meets two unequal pairs of cross roofs. End their
  // ridges inside the main slope and cut the four valleys together.
  const wings=[{z:.75,width:14.416,...pitchAt(10.8,ridge-eaves)}]
  function wing(id,left,right,z,rise){
    const sign=Math.sign(z),x=sign*(left+right)/2,width=right-left
    const g=model.elevation(id,face(p,x,z,sign>0?0:pi),{width,top:eaves+rise})
    gableFace(g,{width,base,eaves,rise,wall:gault})
    const length=Math.abs(z-.75)
    wings.push({x,z:(z+.75)/2+sign*.054,width:length+.108,...pitchAt(width,rise),yaw:pi/2})
    rakes(g,width,rise)
    sash(g,'attic',0,9.06,1.36,.95)
    return g
  }
  function core(x,z,width,depth){
    p.block(x,z,width,depth)
    p.box(x,(base+eaves)/2,z,width-2*leaf,eaves-base,depth-2*leaf,gault)
  }
  core(0,.75,14.2,10.8)
  const three=wing('front',-7.1,-1.52,-6.15,3.95)
  const two=wing('approach-west',2.84,7.1,-5.16,3.37)
  // Extend only the two front wings. The exposed cheeks return to the
  // recessed stair with the same bands as the fronts.
  for(const [id,k,w,d] of [['east',1,5.58,1.5],['west',-1,4.26,.51]]){
    const x=k*(7.1-w/2),z=-4.65-d/2
    p.block(x,z,w,d)
    p.box(x,(base+eaves)/2,z+leaf,w-2*leaf,eaves-base,d,gault)
    const cheek=model.elevation(id+'-cheek',face(p,k*(7.1-w),z,-k*pi/2),{width:d,skin:true})
    rainwater(cheek,null)
    const depth=10.8+d
    const end=model.elevation(id+'-end',face(p,k*7.1,.75-d/2,k*pi/2),{width:depth-2*leaf,skin:true})
    p.gable(k*(7.1-leaf/2),eaves,.75,leaf,ridge-eaves,10.8,gault)
    rakes(face(p,k*7.1,.75,k*pi/2),10.8,ridge-eaves)
    // The west end is blind in POX0423112. Carry the iron at the
    // low end of the short return down the unbroken wall.
    rainwater(end,k*(5.04+d/2),d+.27,k*(5.4-.135))
    if(k===1){
      // The upper sash on the garden return survives in both Taunt
      // POX0089595 and Thomas POX0316099. The narrow width fits the
      // 1.10 m left by the stair. Foliage hides the wall below.
      sash(end,'side-garden',-5.55,5.51,1.87,.632)
      sash(end,'side-ground',5.03,2.1,2.02,.82)
      sash(end,'side-upper',5.03,5.51,1.87,.82)
    }
  }
  const stair=model.elevation('approach',face(p,-.66,-4.65,pi),{width:4.36,skin:true})
  for(const [i,[s,h]] of floors.entries()){
    for(const x of i===0?[-.8,.8]:[-1.69,0,1.69])sash(three,'room-'+i+'-'+x,x,s,h)
    for(const x of [-.75,.75])sash(two,'room-'+i+'-'+x,x,s,h,.957)
  }
  sash(stair,'half-landing',-1.183,3.64,1.03,.757,{use:'landing'})
  sash(stair,'upper-landing',-.78,5.94,1.13,.815,{use:'landing'})
  porch(stair,-.66-doorAxis)
  rainwater(stair,-1.993,stair.w-.19)

  // Taunt POX0089595 confirms the garden gables and projection.
  // Benson, Life and Letters of Maggie Benson (1917), facing p.47,
  // shows three tall sashes below a pair in the eastern gable.
  const bay=wing('garden-west',-7.1,-1.12,6.15,4.09)
  const rooms=wing('garden-east',1.61,7.1,6.15,3.84)
  const centre=model.elevation('garden',face(p,.245,6.15),{width:2.73,skin:true})
  // Three projecting brick courses turn from the entrance recess
  // round the west end and the two splays, stopping at the stair link.
  const paths=[[[7.1,-3.75],[7.1,-6.15],[1.52,-6.15],[1.52,-4.65]],
    [[-2.84,-4.65],[-2.84,-5.16],[-7.1,-5.16],[-7.1,6.15],...gardenCant,[7.1,6.15],[7.1,5.05]]]
  for(const path of paths)for(const y of courses)course(p,brick,path.map(([x,z])=>[x,y,z]),
    [[-.008,-.072],[.039,-.072],[.047,-.067],[.048,-.056],[.057,-.056],
      [.061,-.051],[.061,.018],[.057,.023],[.054,.023],[.054,.031],
      [.074,.031],[.082,.037],[.082,.044],[.079,.049],[.074,.052],
      [.074,.057],[.092,.057],[.092,.108],[.085,.114],[-.008,.137]])
  gardenBay(model,bay)
  for(const [i,[s,h]] of floors.entries()){
    sash(centre,'room-'+i,-.12,s,h,1.13)
    for(const x of i===1?[-1.41,0,1.41]:[-1.41,1.41])sash(rooms,'room-'+i+'-'+x,x,s,h)
  }
  rainwater(centre,1.182)
  finishRoof(model,p,wings)
}
