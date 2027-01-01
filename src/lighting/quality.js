import * as T from 'three'
import {profile,qualityModes} from '../engine/profile.js'
import {pixelOffsets} from '../renderers/sampling.js'

// Both backends use the same display budget and camera-cut rules. Each
// backend owns its frame history and any programs affected by a mode.
export function graphics(backend,air,resize,surfaces){
  const select=document.getElementById('quality')
  const passes=backend.passes(air,surfaces)
  let mode,width,height,minRatio,maxRatio,frames=0,elapsed=0,slowest=0,late=0,headroom=0
  const position=new T.Vector3(),orientation=new T.Quaternion()
  const travel=new T.Vector3(),inverse=new T.Quaternion(),shutter=new T.Vector4()
  let lastFrame=0,lastNear,lastWeather,lastDay,lastFov
  function reset(){
    passes.reset()
    lastFrame=0
  }
  function choose(){
    mode=qualityModes[select.value]
    air.quality(mode)
    passes.quality?.(mode)
    reset()
  }
  choose()
  backend.onRestore?.(reset)
  select.onchange=()=>{
    // Both Performance settings share the same shader layouts.
    const temporal=!!mode.samples
    choose()
    resize(!!passes.prepare&&(temporal||!!mode.samples))
  }
  function resolution(width,height){
    const {pixels,ratio,floor,minRatio}=mode
    const max=Math.min(Math.max(minRatio,devicePixelRatio),ratio,Math.sqrt(pixels/(width*height)))
    // Keep smaller windows crisp. On large displays allow the buffer
    // to back off under load while retaining at least 1.2 MP on High.
    const minimum=Math.min(minRatio,Math.sqrt(1200000/(width*height)))
    return [Math.min(max,Math.max(minimum,max*floor)),max]
  }
  return {
    reset,resolution,
    get range(){return mode.range},
    *prepare(scene,camera,meshes){
      if(passes.prepare)yield* passes.prepare(scene,camera,meshes)
    },
    setSize(w,h){
      width=w
      height=h
      ;[minRatio,maxRatio]=resolution(width,height)
      elapsed=frames=slowest=late=headroom=0
      backend.setSize(width,height,maxRatio)
    },
    // Redraw the last composed frame. No simulation steps between samples,
    // so a wheel, a passing train and the camera all stay at the same instant.
    photograph(draw){
      const ratio=backend.pixelRatio
      const edge=profile.compact?2560:3840
      const scale=Math.min(edge/Math.max(width,height),Math.sqrt(edge*edge*9/16/(width*height)))
      const w=Math.round(width*scale),h=Math.round(height*scale)
      try{
        backend.setSize(w,h,1)
        reset()
        // Even without temporal AA the second pass picks up reflections.
        const count=air.sun.castShadow?(mode.samples?pixelOffsets.length:2):1
        for(let i=0;i<count;i++)draw()
        return backend.snapshot()
      }finally{
        backend.setSize(width,height,ratio)
        reset()
      }
    },
    adaptResolution(ms){
      if(minRatio===maxRatio||ms<=0||ms>250)return
      slowest=Math.max(slowest,ms)
      if(ms>23)late++
      elapsed+=ms
      if(++frames<30)return
      // An isolated upload should not resize every render target twice.
      const average=(elapsed-slowest)/(frames-1)
      // Repeated missed refreshes matter even with a good mean. Require
      // three clear windows before paying to allocate larger targets.
      const pressure=average>24||late>=6
      headroom=average<18&&late<=1?headroom+1:0
      elapsed=frames=slowest=late=0
      const ratio=backend.pixelRatio
      const next=pressure?Math.max(minRatio,ratio*.9)
        :headroom>=3?Math.min(maxRatio,ratio*1.06):ratio
      if(Math.abs(next-ratio)>.01){
        headroom=0
        backend.setSize(width,height,next)
      }
    },
    render(scene,camera,forward,drive){
      // Project half a 1/120 s exposure into the current lens. Only the
      // vehicle moves the shutter, never a head turn or a photograph.
      shutter.set(0,0,0,0)
      if(drive&&Math.abs(drive.speed)>3){
        const {speed,bearing,outside}=drive
        const m=camera.projectionMatrix.elements
        travel.set(Math.sin(bearing),0,-Math.cos(bearing)).applyQuaternion(inverse.copy(camera.quaternion).invert())
        travel.multiplyScalar(speed*T.MathUtils.smoothstep(Math.abs(speed),3,10)/240)
        shutter.set(.5*m[0]*travel.x,.5*m[5]*travel.y,-travel.z,outside?7:1.8)
      }
      if((mode.samples||passes.keepHistory)&&air.sun.castShadow){
        const now=performance.now(),u=air.uniforms
        const weather=u.snow.value-u.wetness.value
        // Cuts, disjoint depth ranges and resuming a suspended tab break
        // correspondence. Continuous walking, turning and solar motion do not.
        if(now-lastFrame>400||lastNear!==camera.near||Math.abs(lastFov-camera.fov)>3||position.distanceToSquared(camera.position)>64||
           Math.abs(orientation.dot(camera.quaternion))<.95||Math.abs(weather-lastWeather)>.2||
           lastDay!==u.daypart.value&&!u.cycling.value)reset()
        position.copy(camera.position)
        orientation.copy(camera.quaternion)
        lastNear=camera.near;lastFov=camera.fov;lastWeather=weather;lastDay=u.daypart.value;lastFrame=now
      }else if(lastFrame)reset()
      if(air.sun.castShadow)passes.draw(scene,camera,forward,mode,shutter)
      else if(backend.city)passes.draw(scene,camera,null,{samples:0},shutter)
      else backend.auxiliary(scene,camera)
    }
  }
}
