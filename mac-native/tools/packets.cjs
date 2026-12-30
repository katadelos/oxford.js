const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')

// Write only dirty ranges of a private copy-on-write clone. Keep the old
// descriptor open until publication so even relocated pages can read it.
class Packet {
  constructor(file){
    this.file=file
    this.temp=file+'.'+process.pid+'.incoming'
    this.previous=fs.statSync(file,{throwIfNoEntry:false})?.size??0
    if(this.previous)this.source=fs.openSync(file,'r')
    this.size=this.written=0
  }
  read(at,length){
    if(at<0||at+length>this.previous)throw Error('Invalid packet range in '+this.file)
    if(!this.buffer||this.buffer.length<length)this.buffer=Buffer.allocUnsafe(Math.max(length,65536))
    const bytes=this.buffer.subarray(0,length)
    if(fs.readSync(this.source,bytes,0,length,at)!==length)throw Error('Incomplete packet '+this.file)
    return bytes
  }
  edit(){
    if(this.fd!==undefined)return
    if(this.previous){
      // Node's COPYFILE_FICLONE_FORCE is unavailable on Darwin.
      if(process.platform==='darwin')execFileSync('/bin/cp',['-c',this.file,this.temp])
      else fs.copyFileSync(this.file,this.temp,fs.constants.COPYFILE_FICLONE)
      this.fd=fs.openSync(this.temp,'r+')
    }else this.fd=fs.openSync(this.temp,'wx')
  }
  append(bytes){
    this.edit()
    for(let i=0;i<bytes.length;)i+=fs.writeSync(this.fd,bytes,i,bytes.length-i,this.size+i)
    this.written+=bytes.length
    this.size+=bytes.length
  }
  write(bytes){
    if(this.size>=this.previous)return this.append(bytes)
    const old=this.read(this.size,Math.min(bytes.length,this.previous-this.size))
    if(bytes.equals(old)){this.size+=bytes.length;return}
    for(let i=0;i<bytes.length;i+=16384){
      const part=bytes.subarray(i,i+16384)
      if(part.equals(old.subarray(i,i+16384)))this.size+=part.length
      else this.append(part)
    }
  }
  get path(){return this.fd===undefined?this.file:this.temp}
  commit(){
    if(this.size<this.previous||!fs.existsSync(this.file))this.edit()
    if(this.fd===undefined)return
    if(this.size<this.previous)fs.ftruncateSync(this.fd,this.size)
    fs.closeSync(this.fd)
    this.fd=undefined
    fs.renameSync(this.temp,this.file)
  }
  close(){
    if(this.source!==undefined)fs.closeSync(this.source)
    if(this.fd!==undefined){
      fs.closeSync(this.fd)
      fs.unlinkSync(this.temp)
    }
  }
}

// A changed page can grow, shrink, disappear or change its directory ID.
// Find candidates by the two lengths already in city.json, then compare
// the compressed bytes themselves. The directory can address any order.
class StreetPages {
  constructor(packet){
    this.packet=packet
    this.addresses=[]
    this.candidates=new Map()
    this.changed=[]
    this.same=[]
    this.buffered=this.padding=0
    const city=path.join(path.dirname(packet.file),'city.json')
    if(!packet.previous||!fs.existsSync(city))return
    for(const [offset,length,size] of JSON.parse(fs.readFileSync(city)).pages){
      if(offset<0||offset+length>packet.previous)continue
      const key=length+':'+size
      if(!this.candidates.has(key))this.candidates.set(key,[])
      this.candidates.get(key).push(offset)
    }
  }
  receive(bytes){
    for(let at=0;at<bytes.length;){
      const id=bytes.readUInt32LE(at),length=bytes.readUInt32LE(at+4),size=bytes.readUInt32LE(at+8)
      at+=12
      if(!length||at+length>bytes.length)throw Error('Incomplete street page '+id)
      const data=bytes.subarray(at,at+length)
      const list=this.candidates.get(length+':'+size)
      const i=list?.findIndex(offset=>data.equals(this.packet.read(offset,length)))??-1
      if(i>=0)this.same.push({id,length,offset:list.splice(i,1)[0]})
      else{
        this.changed.push({id,data:Buffer.from(data)})
        this.buffered+=length
      }
      at+=length
    }
    if(this.buffered>=32*1024*1024)this.flush()
  }
  flush(){
    const file=this.packet
    const place=({id,data,offset,length})=>{
      this.addresses[id]=file.size
      if(data)file.write(data)
      else if(offset===file.size)file.size+=length
      else file.append(file.read(offset,length))
    }
    // Fill vacated space first. A little zeroed slack absorbs size changes
    // without shifting the entire tail. Compact beyond 1 MiB per archive.
    let next=0
    for(const page of this.same.sort((a,b)=>a.offset-b.offset)){
      while(next<this.changed.length&&this.changed[next].data.length<=page.offset-file.size)
        place(this.changed[next++])
      const gap=page.offset-file.size
      if(gap>0&&gap+this.padding<=1024*1024){
        file.write(Buffer.alloc(gap))
        this.padding+=gap
      }
      place(page)
    }
    for(;next<this.changed.length;next++)place(this.changed[next])
    this.same=[]
    this.changed=[]
    this.buffered=0
    return this.addresses
  }
}

module.exports={Packet,StreetPages}
