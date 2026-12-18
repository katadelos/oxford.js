import * as T from 'three'
import {heightAt} from '../landscape/terrain.js'

const random=(a,b)=>a+Math.random()*(b-a)

// Screen-facing segments with a white channel and a wider blue corona.
// The ends overlap slightly to close acute bends. Depth testing keeps
// the discharge behind roofs and the terrain, even from a moving camera.
function channel(){
  const geometry=new T.InstancedBufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
  geometry.setIndex([0,1,2,2,1,3])
  const points={}
  for(const key of ['start','end']){
    points[key]=new T.InstancedBufferAttribute(new Float32Array(256*4),4)
    geometry.setAttribute(key,points[key])
  }
  const power={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{power},transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,forceSinglePass:true,
    vertexShader:`
      attribute vec4 start,end;
      varying vec2 edge;
      void main(){
        vec3 a=(viewMatrix*vec4(start.xyz,1.)).xyz;
        vec3 b=(viewMatrix*vec4(end.xyz,1.)).xyz;
        vec3 p=mix(a,b,position.y);
        vec2 axis=b.xy*a.z-a.xy*b.z;
        axis/=max(.0001,length(axis));
        float scale=mix(start.w,end.w,position.y);
        float radius=max(2.,-p.z*.012)*sqrt(scale);
        p.xy+=radius*(position.x*vec2(axis.y,-axis.x)-axis*(position.y-.5)*.17);
        edge=vec2(position.x,scale);
        gl_Position=projectionMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float power;
      varying vec2 edge;
      void main(){
        float d=abs(edge.x);
        float core=1.-smoothstep(.025,.082+fwidth(d)*.4,d);
        vec3 light=vec3(.72,.85,1.)*core+vec3(.31,.43,1.)*.68*exp(-4.8*d);
        gl_FragColor=vec4(light,power*edge.y);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  mesh.visible=false
  mesh.renderOrder=2
  function draw(top,foot){
    let n=0
    // Midpoint displacement preserves the endpoints of every fork.
    function fork(a,b,width,depth,main){
      if(!depth){
        points.start.setXYZW(n,a.x,a.y,a.z,width)
        points.end.setXYZW(n++,b.x,b.y,b.z,main?width:width*.85)
        return
      }
      const m=a.clone().lerp(b,.5),r=a.distanceTo(b)*.18
      m.x+=random(-r,r)
      m.z+=random(-r,r)
      m.y+=random(-r,r)*.43
      fork(a,m,width,depth-1,main)
      fork(m,b,main?width:width*.79,depth-1,main)
      if(main&&depth>=3&&Math.random()<.56){
        const tip=m.clone().add(new T.Vector3(random(-92,92),-random(30,105),random(-92,92)))
        fork(m,tip,random(.32,.67),3,false)
      }
    }
    fork(top,foot,1,6,true)
    geometry.instanceCount=n
    points.start.needsUpdate=points.end.needsUpdate=true
  }
  return {mesh,power,draw}
}

export function thunderstorm(scene,flash){
  const bolt=channel(),foot=new T.Vector3(),top=new T.Vector3()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  scene.add(bolt.mesh)
  let waiting=1.6,age=Infinity
  function reset(){
    waiting=1.6
    age=Infinity
    bolt.mesh.visible=false
    flash.value.w=0
  }
  function update(dt,camera,street){
    waiting-=dt
    age+=dt
    if(waiting<=0){
      const eye=camera.position
      camera.getWorldDirection(foot)
      const yaw=Math.atan2(foot.x,-foot.z)+random(-.72,.72)*Math.atan(camera.aspect*Math.tan(camera.fov*Math.PI/360))
      const range=random(365,840)
      foot.set(eye.x+Math.sin(yaw)*range,0,eye.z-Math.cos(yaw)*range)
      foot.y=heightAt(foot.x,foot.z)
      top.set(foot.x+random(-65,65),Math.max(eye.y+190,random(240,390)),foot.z+random(-65,65))
      bolt.draw(top,foot)
      flash.value.set(top.x,top.y,top.z,0)
      street?.thunder(foot.x,foot.z,eye.distanceTo(foot))
      waiting=random(6,15)
      age=0
    }
    // One fast rise and a lingering, diffuse afterglow. Keep a visible
    // channel on reduced-motion displays with much softer scene lighting.
    const fade=Math.max(0,age-.105)
    bolt.mesh.visible=age<.53
    bolt.power.value=(reduced.matches ? .8 : 1.38)*Math.exp(-fade*8)
    flash.value.w=age<1.7?Math.exp(-fade*3.7)*(reduced.matches ? .21 : 1):0
    return flash.value.w
  }
  return {update,reset}
}
