// Atlas addresses are the same vec4 offsets used by lightPlan. An Oxford
// arrival can replace the initial Windrush atlas in a running session.
export function lighting(device,resources){
  const usage=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST
  const params=new Float32Array(8),sky=device.createBuffer({size:params.byteLength,usage})
  let lamps=device.createBuffer({size:16,usage}),resident
  resources[20]={buffer:lamps}
  resources[21]={buffer:sky}
  function update(u,sun){
    const {x,z}=u.skyDirection.value
    const length=Math.hypot(x,z)||1
    const a=(.46*x-.888*z)/length,b=(.888*x+.46*z)/length
    const {radius,normalBias,bias}=sun.shadow
    if(params[0]!==Math.fround(a)||params[1]!==Math.fround(b)||
       params[2]!==Math.fround(u.cloud.value)||params[3]!==Math.fround(u.sunlight.value)||
       params[4]!==Math.fround(radius)||params[5]!==Math.fround(normalBias)||params[6]!==Math.fround(bias)){
      params.set([a,b,u.cloud.value,u.sunlight.value,radius,normalBias,bias])
      device.queue.writeBuffer(sky,0,params)
    }
    // Daylight does not reference the light lists.
    if(!u.dusk.value||resident===u.localLights.value)return false
    resident=u.localLights.value
    const data=resident.image.data
    const resize=data.byteLength>lamps.size
    if(resize){
      lamps.destroy()
      lamps=device.createBuffer({size:data.byteLength,usage})
      resources[20]={buffer:lamps}
    }
    device.queue.writeBuffer(lamps,0,data)
    return resize
  }
  return {update}
}
