import * as T from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {model,sculpt} from './wardrobe.js'
import {reachHand} from './motion.js'
import * as rig from './rig.js'

// The same faces, hands, sleeves and shoes as the walkers. Solve the
// arms once against the attributes, then bake into the masonry batch.
// Measurements are in the pedestrian's standing frame before scaling.
const figures={
  wolsey:{height:1.757,hands:[[.127,1.292,.256],[.274,.94,.227]],yaw:.19},
  anne:{height:1.897,hands:[[-.261,1.083,.24],[.185,1.054,.242]],yaw:-.06},
  fell:{height:1.765,hands:[[-.144,.983,.226],[.107,1.137,.211]],yaw:-.118},
  frideswide:{height:1.747,hands:[[-.245,1.188,.186],[.096,1.066,.215]],yaw:.127}
}
const stone='#dfcfae',fold='#c2ac89',trim='#ecdbbb'
const bodies=new Map()

// Spare the modern hats, cuffs and everyday tailoring. Retain the same
// elbow blend as the walking sleeve and bend each hand round its prop.
function body(lady,bones){
  if(!bodies.has(lady))bodies.set(lady,model(lady,1).filter(({joint,dye})=>
    joint===3?['skin','hair','fixed'].includes(dye):
      [1,8,9].includes(Math.abs(joint))||!joint&&dye==='skin'))
  return bodies.get(lady).map(({joint,dye,geometry})=>{
    const p=geometry.attributes.position.clone()
    const side=+(joint<0),part=Math.abs(joint)
    const v=new T.Vector3(),w=new T.Vector3()
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j)
      if(part===3)v.applyMatrix4(bones[rig.head])
      else if(part===1||part===9){
        const y=v.y
        if(dye==='top')v.x*=1.064
        if(part===9)v.applyMatrix4(bones[rig.fingers+side])
        else{
          w.copy(v).applyMatrix4(bones[rig.forearm+side])
          v.applyMatrix4(bones[rig.upperArm+side]).lerp(w,1-T.MathUtils.smoothstep(y,.984,1.086))
        }
      }
      p.setXYZ(j,...v)
    }
    return {geometry:{attributes:{position:p},index:geometry.index},dye:dye==='hair'?fold:stone}
  })
}

function costume(role){
  const {joint,loft,oval,line,finish}=sculpt(0)
  const queen=role==='anne',abbess=role==='frideswide',bishop=role==='fell'
  const hem=queen?.305:abbess?.232:.21
  joint(0,stone)
  // A full-length gown with a gathered hem. Fold spacing contracts
  // above the waist, and the open mantle is caught at the shoulders.
  loft([[.039,hem,.157,-.014],[.071,hem+.008,.165,-.014],[.342,hem-.023,.157],
    [.716,.169,.138],[.956,.143,.12],[1.08,.143,.121],[1.258,.174,.148],
    [1.353,.203,.106],[1.405,.099,.092],[1.457,.067,.068,.009]],stone,100,(p,t,j)=>{
    const a=(.017-.0014*j)*Math.sin(t*10+j*.244)
    p[0]+=a*Math.sin(t)
    p[2]+=a*Math.cos(t)
  })
  joint(0,fold)
  for(const k of [-1,1]){
    loft([[.046,.07,.136,-.054,k*hem*.92],[.27,.073,.147,-.046,k*hem*.891],
      [.64,.069,.131,-.03,k*.174],[.91,.067,.122,-.024,k*.147],
      [1.14,.063,.13,-.012,k*.141],[1.33,.092,.145,0,k*.13],[1.382,.077,.123,0,k*.111],
      [1.431,.04,.071,0,k*.059]],fold,30)
    line(trim,.013,[[k*hem*.74,.05,.089],[k*.127,.78,.134],[k*.112,1.28,.157],[k*.05,1.433,.067]])
  }
  if(queen||abbess){
    // Diagonal folds pulled to the clasp of the mantle.
    for(let i=0;i<3;i++)line(trim,.009,[[.136,1.347,.133],[-.02,1.222-i*.061,.158],
      [-.112,1.039-i*.082,.145],[-.181,.867-i*.112,.096]])
  }else{
    // The bishop's short rochet and the cardinal's shoulder cape.
    const bottom=bishop?.491:1.114
    loft([[bottom,.24,.178],[bottom+.052,.227,.177],[1.244,.221,.173],
      [1.344,.224,.138],[1.417,.121,.099],[1.438,.074,.078]],stone,78,(p,t,j)=>{
      const pleat=Math.cos(t*9+j*.2)
      p[2]+=.012*pleat*Math.cos(t)
      p[1]+=Math.max(0,2-j)*(.021*pleat-.042*Math.sin(t))
    })
  }
  joint(0,trim)
  if(queen){
    loft([[1.632,.097,.112,.021],[1.656,.101,.12,.021],[1.683,.093,.105,.021],[1.71,.099,.113,.021]],trim,36)
    for(const k of [-1,1])line(trim,.013,[[k*.09,1.68,.021],[k*.075,1.766,.021],[0,1.799,.021]])
    for(const k of [-1,1]){
      line(trim,.012,[[0,1.677,.021+k*.099],[0,1.765,.021+k*.068],[0,1.799,.021]])
      for(let j=0;j<4;j++)oval(fold,k*(.082+.009*j),1.576-j*.05,.021,.031,.063,.059)
    }
    line(trim,.012,[[0,1.797,.021],[0,1.897,.021]])
    line(trim,.011,[[-.034,1.859,.021],[.034,1.859,.021]])
    oval(trim,.187,1.158,.243,.079,.079,.079)
    line(trim,.009,[[.187,1.227,.243],[.187,1.292,.243]])
    line(trim,.008,[[.16,1.267,.243],[.214,1.267,.243]])
  }else if(abbess){
    loft([[1.251,.177,.073,-.067],[1.447,.134,.091,-.053],[1.61,.109,.12,.012],
      [1.685,.087,.113,.015],[1.747,.015,.018,.018]],trim,36)
    line(trim,.015,[[-.245,.043,.186],[-.245,1.494,.186],[-.22,1.611,.186],
      [-.166,1.606,.186],[-.156,1.556,.186],[-.183,1.531,.186]],0,5,32)
  }else{
    loft([[1.633,.107,.128,.033],[1.661,.114,.124,.03],
      [1.707,.094,.112,.032],[1.735,.104,.119,.034],[1.757,.016,.027,.03]],trim,21)
    if(bishop)for(const k of [-1,1])for(let j=0;j<4;j++)
      oval(fold,k*(.091+.008*j),1.592-j*.054,.009,.032,.059,.046)
    for(const k of [-1,1]){
      line(trim,.009,[[.053*k,1.439,.073],[.073*k,1.342,.154],[0,1.181,.19]])
      if(bishop)oval(trim,k*.037,1.37,.127,.043,.092,.019)
    }
    line(trim,.012,[[0,1.204,.19],[0,1.089,.19]])
    line(trim,.012,[[-.042,1.157,.19],[.042,1.157,.19]])
  }
  if(queen||role==='wolsey'){
    const x=queen?-.261:.274,z=queen?.24:.227
    line(trim,.014,[[x,queen?.74:.017,z],[x,1.497,z]])
    oval(trim,x,1.512,z,.033,.062,.033)
  }else{
    // Bound book held in front of the gown.
    joint(0,fold)
    loft([[.971,.125,.05,.185,.053],[.987,.13,.057,.185,.053],
      [1.247,.13,.057,.185,.053],[1.264,.125,.05,.185,.053]],fold,10)
    for(const x of [-.013,.118])line(trim,.007,[[x,1,.24],[x,1.234,.24]])
  }
  return finish(()=>{})
}

export function statue(f,role,x,y,z,height){
  const {hands,yaw,height:nominal}=figures[role]
  const bones=[],spine=new T.Matrix4()
  for(const [i,p] of hands.entries())reachHand(bones,i,spine,new T.Vector3(...p),{curl:.45})
  bones[rig.head]=new T.Matrix4().makeTranslation(0,1.493,.023)
    .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(.128,yaw,0)))
    .multiply(new T.Matrix4().makeTranslation(0,-1.493,-.023))
  const parts=body(role==='anne'||role==='frideswide',bones)
  const quad=mouldings(f,185),scale=height/nominal
  for(const {geometry,dye} of [...parts,...costume(role)]){
    const pos=geometry.attributes.position,index=geometry.index.array,c=new T.Color(dye)
    const pts=Array.from({length:pos.count},(_,i)=>[x+scale*pos.getX(i),y+scale*pos.getY(i),z+scale*pos.getZ(i)])
    for(let i=0;i<index.length;i+=3)quad(c,pts[index[i]],pts[index[i+1]],pts[index[i+2]])
  }
}
