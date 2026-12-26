// Run from repository root. Source viewer and both city layouts share the
// same generated survey. Rust never needs a browser or Three.js scene.
import {execFileSync} from 'node:child_process'
import {gunzipSync} from 'node:zlib'
import fs from 'node:fs'
import {world} from '../../src/survey/southRoads.js'
import {extent} from '../../src/data/heights.js'
import {division} from '../../src/landscape/v2/parcelsPlan.js'
import {reachesV2} from '../../src/landscape/v2/channel.js'
import {upperWindrushRoads} from '../../src/survey/upperWindrush.js'
import {upperChannels} from '../../src/survey/windrush.js'
import {crawleyRoads} from '../../src/survey/crawleyMill.js'
import * as garden from '../../src/survey/botanicLandscape.js'
import {cherwellNorth} from '../../src/survey/botanicSurvey.js'
import * as survey from '../../src/survey/crawleyLandscape.js'

const binary='.cache/oxford/landscape'
const rust='tools/landscape/compile.rs'
const inputs=[rust,'src/landscape/v2/parcelsPlan.js','tools/landscape/compile.mjs','src/data/terrain.bin','src/data/heights.js','src/survey/southRoads.js']
const mtime=file=>fs.statSync(file,{throwIfNoEntry:false})?.mtimeMs??0
let dtm
const uses=['outside','pasture','hay','marsh','wood','arable','rough','orchard','lawn','garden','bed','walk']
const species=['oak','ash','willow','alder','birch','beech','orchard','hazel','holly','elm','maple','pollard','blackthorn','lime','yew','plane','pine']
function code(list,name){
  const value=list.indexOf(name)
  if(value<0)throw Error('Unknown landscape class '+name)
  return value
}

function compile({bounds,step,parcels,paths,boundaries=[],standards,roads=[],channels,recruit=true}){
  const [west,north,east,south]=bounds
  const w=(east-west)/step,h=(south-north)/step
  if(![w,h,64/step].every(k=>Number.isInteger(k)&&k>0))throw Error('Incomplete habitat grid')
  const lines=[[west,north,w,h,step,+recruit]]
  for(const {points,use} of parcels)lines.push(['land',code(uses,use),...points.flat()])
  function run(tag,points,width,level=()=>0){
    for(let i=1;i<points.length;i++){
      const section=([a,b,d=width])=>[a,b,d/2,level(b,a)]
      const p=section(points[i-1]),q=section(points[i])
      if(Math.min(p[0],q[0])>east+80||Math.max(p[0],q[0])<west-80||
         Math.min(p[1],q[1])>south+80||Math.max(p[1],q[1])<north-80)continue
      lines.push([tag,...p,...q])
    }
  }
  for(const args of channels)run('water',...args)
  for(const [points,width] of roads)run('road',points,width)
  for(const {points,width} of paths)run('path',points,width)
  if(boundaries.length){
    const {runs,gates}=division(parcels,boundaries)
    for(const {points,kind,management} of runs){
      const managed=kind==='hedge'&&management!=='overgrown'
      run(managed?'cut':kind,points,1)
    }
    for(const {from,to} of gates)run('path',[from,to],2.4)
  }
  for(const {a,b,height,species:name} of standards){
    if(!(a>=west&&a<east&&b>=north&&b<south&&height>0&&height<=25.5))
      throw Error('Planting outside habitat or height range at '+[a,b])
    lines.push(['tree',a,b,height,code(species,name)])
  }
  const [left,top,pitch,cols]=extent
  dtm??=gunzipSync(fs.readFileSync('src/data/terrain.bin'))
  const field=Buffer.alloc(w*h*2)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const [x,z]=world(west+step*(i+.5),north+step*(j+.5))
    const u=(x-left)/pitch,v=(z-top)/pitch,l=Math.floor(u),m=Math.floor(v)
    const row=k=>{
      const at=2*(l+k*cols)
      return dtm.readUInt16LE(at)*(1-u+l)+dtm.readUInt16LE(at+2)*(u-l)
    }
    field.writeUInt16LE(Math.round(row(m)*(1-v+m)+row(m+1)*(v-m)),2*(i+j*w))
  }
  const input=Buffer.concat([Buffer.from(lines.map(x=>x.join(' ')).join('\n')+'\nend\n'),field])
  const data=execFileSync(binary,{input,maxBuffer:16<<20})
  const stems=[]
  for(let k=w*h*4;k<data.length;k+=12){
    const a=west+data.readInt16LE(k)/10,b=north+data.readInt16LE(k+2)/10
    stems.push([a,b,data[k+4]/10,species[data[k+5]],data.readUInt32LE(k+8),data[k+6]/255])
  }
  // Independently addressable 64 m pages. Four bytes per cell, runs in
  // row order. Do not inflate the fine field for the rest of the valley.
  const pages=[],size=64/step
  for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
    const runs=[]
    let prev=-1
    for(let j=y;j<y+size;j++)for(let i=x;i<x+size;i++){
      const word=i<w&&j<h?data.readUInt32LE(4*(i+w*j)):0
      const k=runs.length-5
      if(word===prev&&runs[k]<255)runs[k]++
      else runs.push(1,word&255,(word>>8)&255,(word>>16)&255,word>>>24)
      prev=word
    }
    pages.push(Buffer.from(runs).toString('base64'))
  }
  console.log('Landscape:',w*h,'cells,',pages.length,'pages,',stems.length,'stems')
  return {bounds,step,uses,stems,pages}
}

function build(name,sources,plan){
  const target='src/data/'+name+'Habitat.js'
  const dirty=[...inputs,...sources].some(file=>mtime(file)>mtime(target))
  if(!dirty&&!process.argv.includes('--force'))return
  fs.mkdirSync('.cache/oxford',{recursive:true})
  if(mtime(binary)<mtime(rust))execFileSync('rustc',['--edition=2021','-O',rust,'-o',binary])
  const region=compile(plan)
  const text='// Generated by tools/landscape/compile.mjs from OS surveys and EA DTM.\n'+
    Object.entries(region).map(([key,v])=>'export const '+key+'='+JSON.stringify(v)).join('\n')+'\n'
  if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==text){
    fs.writeFileSync(target+'.tmp',text)
    fs.renameSync(target+'.tmp',target)
  }else if(dirty){
    // A survey edit may leave all quantised cells and stems unchanged.
    const now=new Date()
    fs.utimesSync(target,now,now)
  }
}
build('botanic',['src/survey/botanicLandscape.js','src/survey/botanicSurvey.js'],{
  bounds:[912,304,1168,560],step:.5,...garden,recruit:false,
  channels:[[cherwellNorth.map(([a,b,r])=>[a,b,2*r]),14,()=>54.86-64]]
})
build('crawley',['src/landscape/v2/channel.js',
  ...['upperWindrush','windrush','crawleyMill','crawleyLandscape'].map(name=>'src/survey/'+name+'.js')],
  {bounds:[-17200,-5300,-16600,-4450],step:2,...survey,
  roads:[...crawleyRoads,...upperWindrushRoads],channels:upperChannels.map(args=>{
    const reach=reachesV2.find(r=>r.points===args[0])
    return reach?[reach.points,reach.width,reach.level]:args
  })})
