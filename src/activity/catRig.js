import * as T from 'three'
import {contactShadows,nextInstance} from './figures.js'
import {catBody,catDetail,coatMaterial} from './catCoat.js'

// Grab3D's rigged tabby, sampled in local metres with +Z towards
// the nose. The toe joints are fitted to .38 m per cycle. During the
// first 60 percent of each step a paw travels back at street speed.
export function catRig(scene,shadeActor){
  const material=coatMaterial(),pools=[[],[]],used=[0,0]
  const shadows=contactShadows(16)
  scene.add(shadows)
  const local=new T.Matrix4(),bounds=new T.Sphere(new T.Vector3(),.62)
  function make(close){
    const body=catBody(close)
    const mesh=new T.Mesh(body.geometry,material)
    mesh.name='Street cat'
    mesh.userData.animal=mesh.userData.level=true
    mesh.receiveShadow=true
    mesh.frustumCulled=false
    scene.add(mesh)
    shadeActor(mesh)
    return {...body,mesh}
  }
  function draw(cat,view,eye){
    const {x,y,z,size,yaw,walking,phase,coat}=cat
    bounds.center.set(x,y+.2,z)
    const detail=+catDetail(eye.distanceToSquared(bounds.center))
    if(!view.intersectsSphere(bounds))return
    const i=used[detail]++,pool=pools[detail]
    const {mesh,paint,pose}=pool[i]??=make(!!detail)
    mesh.visible=true
    mesh.position.set(x,y,z)
    mesh.scale.setScalar(size)
    mesh.rotation.y=yaw
    mesh.updateMatrix()
    paint(coat)
    pose(walking,phase)
    function patch(x,z,w,h){
      local.makeScale(w,1,h).setPosition(x,.015,z)
      shadows.setMatrixAt(nextInstance(shadows),local.premultiply(mesh.matrix))
    }
    patch(0,0,.24,.42)
    if(detail)for(let foot=0;foot<4;foot++){
      const fore=foot%2,side=foot>=2
      const t=phase-(side?.5:0)-(fore?.1875:0),step=t-Math.floor(t)
      const lift=walking?Math.sin(Math.PI*Math.max(0,(step-.6)/.4)):0
      const load=1-T.MathUtils.smoothstep(lift,.02,.7)
      if(load){
        const stride=walking?.38*(.3-step+T.MathUtils.smoothstep(step,.6,1)):0
        patch(side?.042:-.042,(fore?.133:-.098)+stride,.055*load,.078*load)
      }
    }
  }
  function reset(){
    for(let i=0;i<2;i++){
      for(let j=0;j<used[i];j++)pools[i][j].mesh.visible=false
      used[i]=0
    }
    shadows.count=0
  }
  function finish(){
    shadows.visible=shadows.count>0
    if(shadows.visible)shadows.instanceMatrix.needsUpdate=true
  }
  return {draw,reset,finish}
}
