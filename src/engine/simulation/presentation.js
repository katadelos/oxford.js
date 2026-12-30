import {Bits,Kind} from './protocol.js'

// A second instance of the same compiled module owns only the sampling
// window. A busy simulation worker never holds up the display clock.
export async function presentation(compiled,layout){
  const api=(await WebAssembly.instantiate(compiled)).exports
  const h=api.ox_present_create(),view=api.ox_alloc(7*4)
  const visible=[],o=layout.offset,{stride,offset:m}=layout.motion
  let last=0,input=0,capacity=0
  function accept({signed,count,tick,generation}){
    if(signed.byteLength>capacity){
      if(input)api.ox_free(input,capacity)
      capacity=Math.ceil(signed.byteLength/4096)*4096
      input=api.ox_alloc(capacity)
      if(!input)throw Error('Insufficient memory to sample the street')
    }
    new Int32Array(api.memory.buffer,input,signed.length).set(signed)
    if(api.ox_present_push(h,input,count,tick,generation)!==layout.OX_OK)
      throw Error('Invalid street snapshot')
  }
  function present(t,rate){
    const count=api.ox_present_sample(h,Math.max(0,t-last)*.001,rate==='max'?-1:Number(rate))
    last=t
    if(!count){visible.length=0;return}
    // Only retain decoded values. Memory growth can detach all three views.
    const base=api.ox_present_rows(h)>>>0,n=count*stride,buffer=api.memory.buffer
    const u=new Uint32Array(buffer,base,n),i=new Int32Array(buffer,base,n),f=new Float32Array(buffer,base,n)
    for(let j=0,k=0;j<count;j++,k+=stride){
      const p=visible[j]??={},r=k+m.pose
      p.id=u[r+o.id];p.kind=u[r+o.kind];p.parent=u[r+o.parent];p.action=u[r+o.action]
      const flags=u[r+o.flags]
      p.flags=p.kind===Kind.CARRIAGE||p.kind===Kind.MOTOR?Bits.model(flags):flags
      p.x=i[r+o.x];p.y=i[r+o.y];p.z=i[r+o.z];p.dx=i[r+o.dx];p.dz=i[r+o.dz]
      p.speed=i[r+o.speed];p.travel=i[r+o.travel]
      p.heading=f[k+m.heading];p.steer=f[k+m.steer];p.pitch=f[k+m.pitch];p.bank=f[k+m.bank]
      p.turn=f[k+m.turn];p.front=f[k+m.front];p.stride=f[k+m.stride]
      if(p.kind===Kind.RESIDENT||p.kind===Kind.PLAYER){
        p.style=u[k+m.style];p.lady=!!u[k+m.dress]
        p.scale=f[k+m.scale];p.build=f[k+m.build];p.gaze=f[k+m.gaze]
      }
      p.phase=f[k+m.phase];p.weight=f[k+m.weight];p.clip=u[k+m.clip];p.continuous=u[k+m.continuous]
    }
    visible.length=count
  }
  function camera(kind,outside,yaw,pitch,bearing,vehicle,mount){
    api.ox_camera(view,kind,+outside,yaw,pitch,bearing,vehicle?.pitch??0,vehicle?.bank??0,
      mount?.centre??0,mount?.length??0,mount?.eye[0]??0,mount?.eye[1]??0,mount?.eye[2]??0)
    return new Float32Array(api.memory.buffer,view,7)
  }
  function dispose(){
    api.ox_present_destroy(h)
    if(input)api.ox_free(input,capacity)
    api.ox_free(view,7*4)
  }
  return {accept,present,camera,visible,dispose,get time(){return api.ox_present_tick(h)}}
}
