import {loadOutlines} from '../../src/core/districts.js'
import {fieldLines} from '../../src/survey/mapFields.js'
import {outlineCount,eachOutline,streets} from '../../src/survey/plan.js'
import {grid,C,S} from '../../src/survey/southRoads.js'
import {mitres} from '../../src/survey/streetProfile.js'
import {reaches,worcesterLake,hinkseyLake} from '../../src/water/valley.js'
import {channels} from '../../src/water/channelLevels.js'
import {blenheimLake} from '../../src/data/blenheimLake.js'
import {mainLines} from '../../src/rail/line.js'
import {extensions} from '../../src/rail/formation.js'
import {landmarks,illustration} from '../../src/viewer/landmarks.js'
import {stationViews} from '../../src/rail/shuttle.js'
import {plates} from '../../src/survey/plates.js'

// Reuse the miniatures from the illustrated atlas. Rasterise each design
// once at double size, then reference it by name across the county.
async function miniatures(write){
  const designs=[...new Set(landmarks.map(([,type])=>type))]
  const canvas=document.createElement('canvas')
  canvas.width=192
  canvas.height=148*designs.length
  const g=canvas.getContext('2d')
  for(const [i,kind] of designs.entries()){
    const svg=illustration(kind).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="192" height="148" stroke="#443629" stroke-linejoin="round" stroke-linecap="round" ')
    const image=new Image()
    image.src='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg)
    await image.decode()
    g.drawImage(image,0,i*148)
  }
  await write('miniatures.bin',await new Promise(resolve=>canvas.toBlob(resolve)))
  return Object.fromEntries(landmarks.map(([name,type])=>[name,designs.indexOf(type)]))
}

// Keep the north-up paths from viewer/illustration, including the widths
// and order of the waterways. Only the building polygons are in world axes.
export async function map(write,footways){
  await loadOutlines()
  if(!outlineCount())throw Error('Missing atlas outlines')
  const paths=[]
  function line(kind,points){
    paths.push(kind,points.length)
    for(const [x,z] of points)paths.push(x,z)
  }
  for(const field of fieldLines()){
    paths.push(0,field.length/2)
    for(const coordinate of field)paths.push(coordinate)
  }
  const water=width=>width>18?3:width>8?2:1
  for(const {points,width} of reaches)line(water(width),points)
  for(const channel of channels)line(channel[0][2]>11?3:channel[0][2]>5?2:1,channel)
  for(const lake of [blenheimLake,worcesterLake,hinkseyLake])line(4,lake)
  let seed=1902
  eachOutline(shape=>{
    if(shape.length<3)return
    seed=Math.imul(1664525,seed)+1013904223>>>0
    line(5+(seed>>>30),shape.map(([x,z])=>grid(x,z)))
  })
  for(const [points,width,,sections] of streets){
    if(points.length)line(width>7?10:9,points)
    if(points.length<2 || (!sections && !footways.has(points)))continue
    const normals=mitres(points)
    for(const side of [-1,1])line(12,points.map(([x,y],i)=>{
      const r=side*(sections?sections[i].width:width)/2
      return [x+r*normals[i][0],y+r*normals[i][1]]
    }))
  }
  for(const rail of [mainLines[0],mainLines[4],...extensions.map(section=>section.down)])line(11,rail)
  await write('map.bin',new Float32Array(paths))
  const icons=await miniatures(write)
  const aliases=Object.fromEntries(landmarks.filter(([, ,label])=>label).map(([name,,label])=>[name,label]))
  const stations=stationViews.map(([name])=>name)
  for(const station of stations)icons[station]??=icons['Oxford station']
  const sheets=[]
  let start=0
  for(const [key,x,y,width,height] of plates){
    const response=await fetch('assets/maps/'+key+'.webp')
    if(!response.ok)throw Error('Missing OS map '+key)
    const image=await response.blob()
    sheets.push({key,x,y,width,height,start,size:image.size})
    await write('sheets.bin',image)
    start+=image.size
  }
  await write('map.json',JSON.stringify({frame:[...grid(0,0),C,S],icons,aliases,stations,sheets}))
}
