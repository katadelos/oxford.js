import {reliefColour} from '../materials.js'
import {Color,Matrix4,Vector3} from 'three'
import {costs} from '../../core/inspection.js'
import {posedBody,headPose} from '../../activity/people/posedBody.js'
import {sculpt} from '../../activity/people/figure.js'
import {mouldings} from '../nearby.js'

// As in the glass chamber, pose and dress the pedestrian at full scale,
// rotate around the eyes, then place the figure on the panel. Only compress
// depth after solving the arms, so hand contacts survive the projection.
export function figureRelief(f,{x,y,z,scale,yaw=0,lean=0,look=0,bow=0,hands,stance,
    dress,lady=false,detail=1,compression=.29,colour='#dcc6a0',range=85,bed,depthCurve}){
  const wardrobe=sculpt(0)
  dress(wardrobe)
  const costume=wardrobe.finish(()=>{})
  const body=posedBody(lady,hands,look,detail).filter(p=>Math.abs(p.joint)!==8)
  const pose=new Matrix4().makeRotationZ(lean).multiply(new Matrix4().makeRotationY(yaw))
  const nod=new Matrix4().makeRotationX(bow)
  const draw=mouldings(f,range),stone=new Color(colour.tint??colour),c=reliefColour(colour,'ashlar')
  const a=new Vector3(),b=new Vector3()
  // A shallow carving may preserve facial volume while squeezing the
  // back into the wall. Apply the same depth map to attached props.
  const project=p=>[x+p.x,y+p.y,z+(depthCurve?depthCurve(p.z):p.z*compression)]
  // The head, sleeves and hands turn together about the waist. Blend
  // the robe into the new pose at the belt while keeping the hem fixed.
  function place(p,upper=false){
    if(stance){
      const {twist=0,bend=0,shift=0}=stance
      const u=upper?1:Math.max(0,Math.min(1,(p.y-.72)/.51)),v=u*u*(3-2*u)
      const a=twist*v,b=bend*v
      const x=p.x*Math.cos(a)+p.z*Math.sin(a),z=p.z*Math.cos(a)-p.x*Math.sin(a)
      const t=upper?1:Math.min(1,p.y/.86)
      p.set(x+shift*t,(p.y-.934)*Math.cos(b)-z*Math.sin(b)+.934,
        (p.y-.934)*Math.sin(b)+z*Math.cos(b))
    }
    p.y-=1.58
    return p.applyMatrix4(pose).multiplyScalar(scale)
  }
  function onPanel(point,upper=false){
    const p=new Vector3().fromArray(point)
    return project(place(p,upper))
  }
  function clip(points){
    if(bed===undefined)return points
    const panel=[]
    for(let i=0;i<3;i++){
      const a=points[i],b=points[(i+1)%3]
      if(a[2]>=bed)panel.push(a)
      if((a[2]-bed)*(b[2]-bed)<0){
        const t=(bed-a[2])/(b[2]-a[2])
        panel.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),bed])
      }
    }
    return panel
  }
  for(const {geometry,dye,joint} of body.concat(costume)){
    const pos=geometry.attributes.position,indices=geometry.index.array
    const shade=typeof dye==='number'?dye:dye==='hair'?.59:dye==='fixed'?.42:dye==='skin'?1.04:.91
    const points=Array.from({length:pos.count},(_,i)=>{
      const v=new Vector3().fromBufferAttribute(pos,i)
      if(joint===3){
        v.y-=1.58
        v.applyMatrix4(nod)
        v.y+=1.58
      }
      return place(v,joint!==0)
    })
    for(let i=0;i<indices.length;i+=3){
      const u=points[indices[i]],v=points[indices[i+1]],w=points[indices[i+2]]
      const normal=a.subVectors(v,u).cross(b.subVectors(w,u)).normalize()
      // Retain the original fold shading on the flattened carving.
      const light=.687+.341*normal.y+.175*normal.z-.212*normal.x
      c.copy(stone).multiplyScalar(shade*light)
      const panel=clip([u,v,w].map(project))
      if(panel.length>=3)draw(c,...panel)
    }
  }
  const head=headPose(look)
  function onHead(point){
    const p=new Vector3().fromArray(point).applyMatrix4(head)
    p.y-=1.58
    p.applyMatrix4(nod)
    p.y+=1.58
    return project(place(p,true))
  }
  return {onPanel,onHead,scale,hands:hands.map(p=>onPanel(p,true))}
}


// The eye anchor, head turn and nod are the same as for a complete
// figure. Terminate the shoulders at a closed circular bearing on the
// socle. A costume can dress this surface without needing dummy arms.
export function portraitBust(f,{dress,...pose}){
  return figureRelief(f,{compression:1,...pose,hands:[],dress(wardrobe){
    const {joint,loft}=wardrobe
    joint(0,1)
    loft([[1.012,0,0],[1.012,.092,.092],[1.047,.125,.098],
      [1.141,.206,.134],[1.206,.248,.146],[1.31,.253,.14],
      [1.368,.21,.116],[1.407,.117,.091],[1.455,.066,.068,.012]],'white',44)
    dress?.(wardrobe)
  }})
}

// Freestanding figure. Keep the garment on the plinth while the head
// turns and the arms reach the grip points in the 1.73 m body frame.
export function posedStatue(f,{y,height=2,hands=[[-.27,.92,.19],[.14,1.18,.26]],
    dress=mantle,range=460,...pose}){
  const scale=height/1.73
  costs?.joints.load(f,'statue',pose.x,y,pose.z,.125*scale)
  return figureRelief(f,{...pose,y:y+1.58*scale,scale,hands,dress,range,compression:1})
}

function mantle({joint,loft}){
  joint(0,1)
  // Shift the supporting hip and let the folds gather over the opposite knee.
  loft([[0,.26,.185,.014],[.035,.262,.184,.014],[.21,.23,.159,.01],
    [.47,.208,.169,.032,.017],[.68,.197,.14,0,.034],[.88,.187,.144,0,.039],
    [1.03,.147,.124,0,.019],[1.09,.159,.135],[1.24,.193,.162,.009],
    [1.35,.232,.136],[1.402,.185,.099],[1.457,.065,.06,.011]],'white',80,
    (p,t,j)=>{
      const fold=.016*Math.cos(8*t+.35*j+Math.sin(t))*(1-j/14)
      p[0]+=fold*Math.sin(t)
      p[2]+=fold*Math.cos(t)
    })
  joint(0,.91)
  loft([[.63,.212,.173,.016],[.69,.223,.186,.016],[.73,.21,.18,.016],
    [.78,.214,.187,.016],[.84,.207,.185,.016],[.87,.2,.176,.016]],'white',56,
    (p,t)=>{p[1]+=.27*Math.sin(t)+.042*Math.cos(2*t)})
}

// Advance one knee, gather a pleated robe above it and take a separate
// cope over the shoulders. The open edges have thickness and turn back
// on themselves so the hanging folds stand clear of the under-robe.
export function drapedStatue(f,{shift=0,twist=0,bend=0,step=0,folds=9,cope=.87,...pose}){
  if(!(Number.isInteger(folds)&&folds>=3&&cope>=0&&cope<1.4))throw Error('Invalid drapery')
  return posedStatue(f,{...pose,stance:{shift,twist,bend},dress({joint,loft,surface}){
    joint(0,.97)
    loft([[0,.238,.176],[.041,.239,.175],[.27,.221,.16],[.488,.212,.158],
      [.73,.184,.155],[.92,.171,.141],[1.08,.141,.12],[1.271,.194,.164],
      [1.347,.211,.117],[1.406,.15,.088],[1.462,.061,.066,.014]],'white',folds*10,
    (p,a,i)=>{
      const fold=.014*Math.cos(folds*a+.32*i)*(1-i/12)
      const knee=Math.max(0,1-Math.abs(p[1]-.488)/.437)*Math.max(0,Math.cos(a-Math.sign(step)*.48))
      p[0]+=fold*Math.sin(a)
      p[2]+=fold*Math.cos(a)+Math.abs(step)*knee
    })
    if(!cope)return
    joint(0,.86)
    function cloth(u,v,d=0){
      const a=(u-.5)*(5.94-1.53*v)+Math.PI
      const r=.145+.072*Math.sin(Math.PI*Math.min(1,v*3))+.109*v+.018*Math.cos(folds*a+.8*v)-d
      return [r*Math.sin(a),1.41-cope*v-.081*Math.cos(a)*(1-v),.87*r*Math.cos(a)-.038*v,'white']
    }
    for(const d of [0,.014])surface(4*folds,6,(u,v)=>cloth(u,v,d),false,d>0)
    for(const u of [0,1])surface(1,6,(t,v)=>cloth(u,v,t*.014))
    for(const v of [0,1])surface(4*folds,1,(u,t)=>cloth(u,v,t*.014))
  }})
}

// The seat is the underside of the pelvis. Angles in radians lift the
// thigh from horizontal and swing the shin forward from vertical.
// Cloth interpolates the two leg chains across the lap and down the shins.
export function seatedStatue(f,{y,height=1.73,legs=[{},{}],folds=7,range=460,...pose}){
  if(legs.length!==2||!(height>0&&Number.isInteger(folds)&&folds>0))
    throw Error('Invalid seated figure')
  const seat=.79,scale=height/1.73
  const knees=legs.map(({thigh=0},i)=>[(i?1:-1)*.103,
    .89+.427*Math.sin(thigh),.427*Math.cos(thigh)])
  const ankles=knees.map(([x,h,z],i)=>{
    const {shin=0}=legs[i]
    return [x,h-.436*Math.cos(shin),z+.436*Math.sin(shin)]
  })
  function dress({joint,loft}){
    joint(0,.97)
    loft([[seat,.16,.122],[.876,.19,.143],[1.04,.139,.109],[1.18,.178,.127],
      [1.307,.219,.131],[1.36,.211,.102],[1.445,.076,.072],[1.48,.061,.059]],'white',28)
    joint(0,.88)
    loft([[0,.18,.108],[0,.224,.115],[0,.235,.112],
      [seat,.247,.329,.185],[.872,.251,.348,.189],[.925,.231,.306,.176],
      [.987,.19,.162,.021],[1.031,.159,.131,.006]],'white',52,(p,a,j)=>{
      const t=(1+Math.sin(a))/2
      const across=(pair,i)=>pair[0][i]*(1-t)+pair[1][i]*t
      const h=across(knees,1),z=across(knees,2)
      if(j<3){
        const u=[-.11,.14,.78][j]
        p[1]=u*h+(1-u)*across(ankles,1)
        p[2]+=u*z+(1-u)*across(ankles,2)
      }else if(j<6){
        const weight=(1+Math.cos(a))/2
        p[1]+=weight*(h-.89)
        p[2]+=weight*(z-.427)
      }
      const fold=.021*Math.cos(folds*a+.19*j)
      p[0]+=fold*Math.sin(a)
      p[2]+=fold*Math.cos(a)
    })
    joint(0,1)
    for(const [x,h,z] of ankles){
      loft([[-.104,.045,.119,.083],[-.069,.071,.148,.084],[-.031,.069,.094,.046],
        [.013,.052,.064,0],[.081,.047,.061,0]].map(([v,w,d,u])=>
        [h+v,w,d,z+u,x]),'white',20)
    }
  }
  const statue=figureRelief(f,{...pose,y:y+(1.58-seat)*scale,scale,dress,range,compression:1})
  return {...statue,knees:knees.map(statue.onPanel),ankles:ankles.map(statue.onPanel)}
}
