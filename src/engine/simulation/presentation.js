import {Bits,Kind,rigSize,readMotorRig,readTeamRig,readDrayRig,readCaskRig,readLeadRig} from './protocol.js'

// A second instance of the same compiled module owns only the sampling
// window. A busy simulation worker never holds up the display clock.
export async function presentation(compiled,layout){
  const api=(await WebAssembly.instantiate(compiled)).exports
  const h=api.ox_present_create(),view=api.ox_alloc(rigSize*4)
  const visible=[],o=layout.offset,{stride,offset:m}=layout.motion
  const walk={ground:0,breath:0,rise:0,strikeAge:-1,run:0}
  let last=0,input=0,capacity=0
  // One aligned scratch record. Each model retains its own decoded
  // parameters. Camera and passenger transforms are consumed immediately.
  let data
  function floats(){
    if(data?.buffer!==api.memory.buffer)data=new Float32Array(api.memory.buffer,view,rigSize)
    return data
  }
  const rig={
    water(lines){
      const ptr=api.ox_alloc(lines.byteLength)
      if(!ptr)throw Error('Insufficient memory for the water survey')
      new Float32Array(api.memory.buffer,ptr,lines.length).set(lines)
      const status=api.ox_sound_water(h,ptr,lines.length)
      api.ox_free(ptr,lines.byteLength)
      if(status!==layout.OX_OK)throw Error('Invalid water sound survey')
    },
    horses(model,count,rear,dray){api.ox_sound_team(h,model,count,rear,+dray)},
    axle(model,rear,track,base){api.ox_motor_axle(h,model,rear,track,base)},
    skids(out,eye,origin,c,s){
      const ptr=api.ox_present_skids(h,eye.x,eye.z,origin[0],origin[1],c,s)
      out.set(new Float32Array(api.memory.buffer,ptr,out.length))
    },
    motor(out,p,radius,model,fl,fr,rl,rr){
      api.ox_motor_rig(view,p.travel*.001,p.slip,p.steer,p.turn,p.front,radius,model.track,model.wheelbase,model.pin,fl,fr,rl,rr)
      return readMotorRig(out,floats())
    },
    team(out,p,front,lift,board){
      api.ox_team_rig(view,p.travel*.001,p.steer,p.turn,p.front,+front,lift,board)
      return readTeamRig(out,floats())
    },
    dray(out,d){
      api.ox_dray_rig(view,d.travel,d.odometer-d.travel,d.frontY,d.h,d.pitch)
      return readDrayRig(out,floats())
    },
    cask(out,p,slot){
      const state=api.ox_cask_rig(view,p.flags,p.action,slot)
      if(state)readCaskRig(out,floats())
      if(state===2)out.pitch=api.ox_skid_pitch(p.action)
      return state
    },
    passenger(heading,facing,p){
      api.ox_passenger(view,heading,facing,p.heave,p.pitchSpring,p.rollSpring,p.surge,p.sway)
      return floats()
    },
    lead(out,length,seconds){
      return api.ox_lead_rig(view,length,seconds)&&readLeadRig(out,floats())
    },
    tack:api.ox_tack
  }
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
    const feet=new Float32Array(buffer,api.ox_present_walk(h),5)
    walk.ground=feet[0];walk.breath=feet[1];walk.rise=feet[2]
    walk.strikeAge=feet[3];walk.run=feet[4]
    const u=new Uint32Array(buffer,base,n),i=new Int32Array(buffer,base,n),f=new Float32Array(buffer,base,n)
    for(let j=0,k=0;j<count;j++,k+=stride){
      const p=visible[j]??={},r=k+m.pose
      p.id=u[r+o.id];p.kind=u[r+o.kind];p.parent=u[r+o.parent];p.action=u[r+o.action]
      const flags=u[r+o.flags]
      p.flags=p.kind===Kind.CARRIAGE||p.kind===Kind.MOTOR?Bits.model(flags):flags
      p.x=i[r+o.x];p.y=i[r+o.y];p.z=i[r+o.z];p.dx=i[r+o.dx];p.dz=i[r+o.dz]
      p.speed=i[r+o.speed];p.travel=i[r+o.travel]
      p.power=u[r+o.power];p.road=u[r+o.road];p.controls=u[r+o.controls]
      p.heading=f[k+m.heading];p.steer=f[k+m.steer];p.pitch=f[k+m.pitch];p.bank=f[k+m.bank]
      p.heave=f[k+m.heave];p.pitchSpring=f[k+m.pitch_spring];p.rollSpring=f[k+m.roll_spring]
      p.surge=f[k+m.surge];p.sway=f[k+m.sway];p.gazeTurn=f[k+m.gaze_turn];p.gaze=f[k+m.gaze]
      p.turn=f[k+m.turn];p.front=f[k+m.front];p.stride=f[k+m.stride]
      if(p.kind===Kind.MOTOR){
        p.slip=f[k+m.slip]
        p.acceleration=f[k+m.acceleration]
      }
      if(p.kind===Kind.RESIDENT||p.kind===Kind.TOWNSPERSON||p.kind===Kind.PLAYER){
        p.style=u[k+m.style];p.lady=!!u[k+m.dress]
        p.scale=f[k+m.scale];p.build=f[k+m.build]
      }
      p.phase=f[k+m.phase];p.weight=f[k+m.weight];p.clip=u[k+m.clip];p.continuous=u[k+m.continuous]
    }
    visible.length=count
  }
  function camera(kind,outside,yaw,pitch,bearing,vehicle,mount,seat,strength){
    const sign=kind===Kind.TRAIN&&Bits.trainReverse(vehicle.flags)?-1:1
    api.ox_camera(view,kind,+outside,yaw,pitch,bearing,vehicle?.pitch??0,vehicle?.bank??0,
      mount?.centre??0,mount?.length??0,sign*(seat?.[0]??0),seat?.[1]??0,sign*(seat?.[2]??0),
      vehicle?.heave??0,vehicle?.pitchSpring??0,vehicle?.rollSpring??0,vehicle?.surge??0,
      vehicle?.sway??0,vehicle?.gazeTurn??0,strength)
    return new Float32Array(api.memory.buffer,view,7)
  }
  // OxfordSound is six words in wasm32. Cue names are static C strings.
  const names=new Map(),decoder=new TextDecoder()
  function sounds(e,s,y,u,v,emit){
    const count=api.ox_present_sounds(h,e,s,y,u,v)
    if(!count)return
    const base=api.ox_sound_rows(h)>>>0,buffer=api.memory.buffer
    const words=new Uint32Array(buffer,base,count*6),values=new Float32Array(buffer,base,count*6)
    for(let i=0;i<words.length;i+=6){
      const ptr=words[i]
      if(!names.has(ptr)){
        const bytes=new Uint8Array(buffer,ptr)
        names.set(ptr,decoder.decode(bytes.subarray(0,bytes.indexOf(0))))
      }
      emit(names.get(ptr),values[i+1],values[i+2],values[i+3],values[i+4],words[i+5])
    }
  }
  function dispose(){
    api.ox_present_destroy(h)
    if(input)api.ox_free(input,capacity)
    api.ox_free(view,rigSize*4)
  }
  return {compiled,accept,present,camera,visible,walk,rig,dispose,sounds,soundFloor:api.ox_sound_floor,soundPath:api.ox_sound_path,
    get time(){return api.ox_present_tick(h)}}
}
