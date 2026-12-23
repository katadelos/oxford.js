import code from './visibility.wgsl'

// Cluster storage is independent of draw order. A streamed source owns
// a contiguous span until its district releases its static record slots.
// Reuse power-of-two spans, keeping all other GPU addresses stable.
const words=12
function clusterStore(){
  const free=[]
  let end=0,lo=Infinity,hi=0
  let data=new Float32Array(4096*words),bits=new Uint32Array(data.buffer)
  function install(source){
    const {orbitClusters:a,staticOffset,aerial}=source
    const count=a.length/7,size=2**Math.ceil(Math.log2(count))
    const bin=free[size]??=[]
    const start=bin.length?bin.pop():end
    if(start===end)end+=size
    if(end*words>data.length){
      const next=new Float32Array(Math.max(data.length*2,end*words))
      const nextBits=new Uint32Array(next.buffer)
      nextBits.set(bits)
      data=next;bits=nextBits
    }
    const indices=new Uint32Array(count)
    for(let i=0,j=0,k=start*words;i<count;i++,j+=7,k+=words){
      if(a[j+5]>96||a[j+4]+a[j+5]>source.staticLength)throw Error('Invalid building cluster span')
      indices[i]=start+i
      data[k]=a[j];data[k+1]=a[j+1];data[k+2]=a[j+2];data[k+3]=a[j+3]
      bits[k+4]=staticOffset+a[j+4]
      bits[k+5]=a[j+5]
      data[k+6]=a[j+6]<=380?a[j+6]:1e20
      data[k+7]=-1
    }
    if(aerial)for(let i=0;i<aerial.length;i+=5){
      const k=(start+aerial[i])*words
      data[k+7]=aerial[i+1]/256
      bits[k+8]=aerial[i+2];bits[k+9]=aerial[i+3];bits[k+10]=aerial[i+4]
    }
    lo=Math.min(lo,start)
    hi=Math.max(hi,start+count)
    source.clusterIds=indices
    source.releaseClusters=()=>{
      bin.push(start)
      source.clusterIds=source.releaseClusters=null
    }
    return indices
  }
  return {
    install,
    get bytes(){return end*words*4},
    upload(queue,buffer,grew){
      if(grew){lo=0;hi=end}
      if(hi>lo)queue.writeBuffer(buffer,lo*words*4,bits,lo*words,(hi-lo)*words)
      lo=Infinity;hi=0
    }
  }
}

export async function visibility(device){
  const module=device.createShaderModule({code,label:'Orbit visibility'})
  const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'cull'}})
  const planes=new Float32Array(32)
  const buffers=[],cache=[],store=clusterStore()
  let refs=new Uint32Array(16384)
  let binding,draws,used,capacity,dirty,scale
  function reserve(i,size,usage){
    if(buffers[i]?.size>=size)return false
    buffers[i]?.destroy()
    buffers[i]=device.createBuffer({size:2**Math.ceil(Math.log2(size)),usage:usage|GPUBufferUsage.COPY_DST})
    binding=null
    return true
  }
  function append(orbit,output){
    for(let j=0;j<orbit.sources.length;j++){
      const source=orbit.sources[j],count=orbit.counts[j]
      const ids=source.clusterIds??store.install(source)
      // Detail bands are prefixes. No cluster crosses a cutoff.
      let n=ids.length
      if(count<source.staticLength){
        let lo=0
        while(lo<n){
          const mid=(lo+n)>>>1
          if(source.orbitClusters[7*mid+4]<count)lo=mid+1
          else n=mid
        }
      }
      if(used+2*n>refs.length){
        const next=new Uint32Array(Math.max(used+2*n,refs.length*2))
        next.set(refs)
        refs=next
      }
      const a=source.orbitClusters
      if(!n||a[7*n-3]+a[7*n-2]!==count)throw Error('Cluster selection does not match draw range')
      for(let i=0;i<n;i++){
        refs[used++]=ids[i]
        refs[used++]=output+a[7*i+4]
      }
      output+=count
    }
  }
  return {
    reset(){draws=used=capacity=0;dirty=false},
    add(draw,orbit){
      scale=orbit.scale
      const entry=cache[draws],begin=used
      if(entry?.orbit===orbit&&entry.revision===orbit.revision&&entry.begin===begin&&entry.output===capacity){
        used=entry.end
      }else{
        append(orbit,capacity)
        cache[draws]={orbit,revision:orbit.revision,begin,end:used,output:capacity}
        dirty=true
      }
      draw.orbitBase=capacity
      capacity+=draw.count
      draws++
    },
    encode(encoder,frustum,camera,pixel){
      cache.length=draws
      if(!draws)return
      for(const [i,p] of frustum.planes.entries()){
        p.normal.toArray(planes,4*i)
        planes[4*i+3]=p.constant
      }
      camera.position.toArray(planes,24)
      planes[27]=pixel
      planes[28]=1/scale
      planes[29]=used/2
      const {UNIFORM,STORAGE,VERTEX}=GPUBufferUsage
      reserve(0,planes.byteLength,UNIFORM)
      const grew=reserve(1,store.bytes,STORAGE)
      reserve(2,capacity*4,STORAGE|VERTEX)
      reserve(3,used*4,STORAGE)
      binding??=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
        entries:buffers.map((buffer,binding)=>({binding,resource:{buffer}}))})
      device.queue.writeBuffer(buffers[0],0,planes)
      store.upload(device.queue,buffers[1],grew)
      if(dirty)device.queue.writeBuffer(buffers[3],0,refs,0,used)
      const pass=encoder.beginComputePass({label:'Cull building clusters'})
      pass.setPipeline(pipeline)
      pass.setBindGroup(0,binding)
      pass.dispatchWorkgroups(Math.ceil(used/128))
      pass.end()
    },
    draw(pass,draw){
      pass.setVertexBuffer(1,buffers[2],draw.orbitBase*4,draw.count*4)
      pass.drawIndexed(draw.length,draw.count,draw.start)
    }
  }
}
