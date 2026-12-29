import {fieldLines} from '../survey/mapFields.js'
import {leighWalks} from '../survey/evenlodeUplandsSouth.js'
import {commonPaths,berkshireParcels} from '../survey/berkshireFields.js'
import {westPaths,woods as westWoods} from '../survey/oxfordWestFields.js'
import {woods as wythamWoods} from '../survey/eynshamApproach.js'
import {southCopses} from '../survey/wythamCopses.js'
import {copses,pine,birch,clumps} from '../survey/southmoorValeWoods.js'
import {shiltonWoods,lewWoods,nortonWoods} from '../survey/valeWoods.js'
import {signetWoods} from '../survey/signetFields.js'
import {outline as copseEdge} from '../survey/eatonCloses.js'
import {rides} from '../survey/wythamRides.js'
import {lowerPaths} from '../survey/lowerMeadows.js'
import {leighWood} from '../survey/lowerFields.js'
import {suttonPaths} from '../survey/sutton.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {streets,eachOutline,valeFootpaths} from '../survey/plan.js'
import {grid} from '../survey/southRoads.js'
import {reaches,worcesterLake,hinkseyLake} from '../water/valley.js'
import {channels} from '../water/channelLevels.js'
import {hardwickStreams} from '../survey/hardwick.js'
import {profile} from '../engine/profile.js'
import {mainLines} from '../rail/line.js'
import {extensions} from '../rail/formation.js'
import {witneyWest,curbridgeBranch} from '../rail/west.js'
import {formation as bamptonLine} from '../survey/curbridgeValeRail.js'
import {formation as alvescotLine} from '../survey/burfordValeRail.js'

// Print in the survey grid, north up. Widths and tiny roof silhouettes
// are deliberately exaggerated to keep the town legible at page scale.
export function illustrationMap(canvas){
  const g=canvas.getContext('2d')
  let seed=1902
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function trace(p,line){
    p.moveTo(...line[0])
    for(let i=1;i<line.length;i++)p.lineTo(line[i][0],line[i][1])
  }
  const fields=new Path2D(),roads=[new Path2D(),new Path2D()],water=[new Path2D(),new Path2D(),new Path2D()]
  function outline(path,line){
    path.moveTo(line[0],line[1])
    for(let i=2;i<line.length;i+=2)path.lineTo(line[i],line[i+1])
  }
  for(const line of fieldLines())outline(fields,line)
  const woodland=new Path2D(),paths=new Path2D()
  for(const line of [leighWood,...wythamWoods,...westWoods,...copses,...pine,...birch]){
    outline(woodland,line)
    woodland.closePath()
  }
  for(const line of [...southCopses,...berkshireParcels.filter(p=>p.use==='wood').map(p=>p.points),
    ...signetWoods.map(([line])=>line),...shiltonWoods.map(([line])=>line),
    ...lewWoods.map(([line])=>line),...nortonWoods.map(([strips])=>copseEdge(strips))]){
    trace(woodland,line)
    woodland.closePath()
  }
  // A number of through lanes are laid on the farmland itself. Keep
  // the cart roads continuous and distinguish the dotted ways on foot.
  for(const {points,width} of [...lowerPaths,...westPaths,...commonPaths,...suttonPaths])
    trace(width>=2.5?roads[0]:paths,points)
  for(const {points} of [...rides,...leighWalks])trace(paths,points)
  for(const street of streets){
    const [line,width]=street
    if(line.length)trace(valeFootpaths.has(street)?paths:roads[+(width>7)],line)
  }
  const railway=new Path2D()
  for(const line of [mainLines[0],mainLines[4],...extensions.map(section=>section.down),
    witneyWest,curbridgeBranch,bamptonLine,alvescotLine])trace(railway,line)
  for(const {points,width} of reaches)trace(water[width>18?2:width>8?1:0],points)
  for(const line of channels)trace(water[line[0][2]>11?2:line[0][2]>5?1:0],line)
  for(const line of hardwickStreams)trace(water[0],line)
  const lakes=new Path2D()
  for(const line of [blenheimLake,worcesterLake,hinkseyLake]){trace(lakes,line);lakes.closePath()}
  // Closing a contour can scan the entire path. Close short runs and
  // append them in order so each ink still gets one fill and one stroke.
  const inks=()=>Array.from({length:4},()=>new Path2D())
  const blocks=inks()
  let run=inks(),count=0
  function append(){
    for(let i=0;i<4;i++)blocks[i].addPath(run[i])
  }
  eachOutline(shape=>{
    if(shape.length<3)return
    const block=run[Math.floor(rand()*4)]
    for(let i=0;i<shape.length;i++){
      const [a,b]=grid(shape[i][0],shape[i][1])
      if(i)block.lineTo(a,b)
      else block.moveTo(a,b)
    }
    block.closePath()
    if(++count%64===0){
      append()
      run=inks()
    }
  })
  append()
  const groves=clumps.map(([a,b,r])=>[a,b,Math.min(1.4,r/26),r/55])
  for(const [x,y,w,h,n] of [[650,-695,455,305,135],[751,818,330,174,48],[985,71,167,216,45],[-180,-27,148,152,52],[1800,21,480,450,96],[1550,-1150,2200,198,113],[-1020,-660,320,1120,107],[-510,955,750,160,95],[2068,1590,794,337,105],[-1870,1350,560,2250,200],[515,-2050,590,480,94],[-330,2250,490,710,138]]){
    for(let i=0;i<n;i++){
      const t=rand()*6.28,r=Math.sqrt(rand())
      groves.push([x+w*r*Math.cos(t),y+h*r*Math.sin(t),.64+rand()*.78,rand()])
    }
  }
  groves.sort((a,b)=>a[1]-b[1])
  const paper=document.createElement('canvas')
  paper.width=paper.height=220
  const ctx=paper.getContext('2d'),noise=ctx.createImageData(220,220)
  for(let i=0;i<noise.data.length;i+=4){
    const grey=rand()>.5?255:30
    noise.data[i]=noise.data[i+1]=noise.data[i+2]=grey
    noise.data[i+3]=rand()*18
  }
  ctx.putImageData(noise,0,0)
  const grain=g.createPattern(paper,'repeat')
  function line(path,color,width){
    g.strokeStyle=color;g.lineWidth=width;g.stroke(path)
  }
  function wash(x,y,r,color){
    const grad=g.createRadialGradient(x,y,0,x,y,r)
    grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
    g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
  }
  function tree(x,y,s,t){
    g.save();g.translate(x,y);g.scale(s,s)
    g.fillStyle='#53623840';g.beginPath();g.ellipse(2,1,8,3,0,0,7);g.fill()
    g.strokeStyle='#735838';g.lineWidth=1.1
    g.beginPath();g.moveTo(0,1);g.lineTo(0,-9);g.stroke()
    g.fillStyle=t<.33?'#97a761':t<.66?'#738f62':'#b3b664'
    g.beginPath();g.ellipse(0,-10,6,7+t*4,-.12,0,7);g.fill();g.stroke()
    g.fillStyle='#ffe99b80';g.beginPath();g.ellipse(-2,-13,2,3,.45,0,7);g.fill()
    g.restore()
  }
  return (cx,cy,scale,w,h)=>{
    const d=Math.min(devicePixelRatio,profile.compact?1.25:2)
    // Canvas dimensions truncate fractions. Round down so a fractional
    // pixel ratio cannot force a new backing store on every drag.
    const width=Math.floor(w*d),height=Math.floor(h*d)
    if(canvas.width!==width)canvas.width=width
    if(canvas.height!==height)canvas.height=height
    g.setTransform(d,0,0,d,0,0)
    g.fillStyle='#eddfac';g.fillRect(0,0,w,h)
    g.save();g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-cx,-cy)
    g.lineCap=g.lineJoin='round'
    for(const [x,y,r] of [[-700,1080,900],[-940,-300,900],[814,875,470],[1160,-640,840],[1835,238,570],[75,2200,900],[2210,-1900,1070]])wash(x,y,r,'#89ae66df')
    wash(330,220,770,'#ffe5b3df')
    const pen=1/scale
    g.fillStyle='#82974957'
    g.fill(woodland)
    line(woodland,'#73814291',1.2*pen)
    line(fields,'#8d93517a',1.3*pen)
    g.setLineDash([3*pen,3*pen])
    line(paths,'#896035aa',1.1*pen)
    g.setLineDash([])
    for(const [i,path] of water.entries()){
      const size=[7,17,31][i]+4*pen
      line(path,'#588984',size+2*pen);line(path,'#8ec6c0',size)
      g.setLineDash([7*pen,18*pen,3*pen,22*pen]);line(path,'#e4f1cf',1.4*pen);g.setLineDash([])
    }
    g.fillStyle='#86bdb8';g.fill(lakes);line(lakes,'#517f79',pen)
    for(const [x,y,r,t] of groves){
      const size=r*Math.min(2,Math.max(.45,pen*.72))
      if(Math.abs(x-cx)*scale<w/2+35&&Math.abs(y-cy)*scale<h/2+65)tree(x,y,size,t)
    }
    g.save()
    g.translate(2*pen,2.5*pen)
    g.fillStyle='#8455303d'
    for(const path of blocks)g.fill(path)
    g.restore()
    for(const [i,path] of blocks.entries()){
      g.fillStyle=['#db905a','#daa976','#bb7554','#efbf86'][i]
      g.fill(path);line(path,'#8d624797',Math.min(2,.8*pen))
    }
    for(const edge of [true,false])for(const [i,path] of roads.entries()){
      line(path,edge?'#ad9066':'#fff4d6',(i?12:5)+(i?3:1)*pen+(edge?1.8*pen:0))
    }
    g.lineCap='butt'
    line(railway,'#674e3e',4+2*pen)
    g.setLineDash([5*pen,6*pen])
    line(railway,'#fff4d6',2+pen)
    g.restore()
    const vignette=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.25,w/2,h/2,Math.hypot(w,h)*.52)
    vignette.addColorStop(0,'#fff5dc15');vignette.addColorStop(1,'#92602d32')
    g.fillStyle=vignette;g.fillRect(0,0,w,h)
    g.fillStyle=grain;g.fillRect(0,0,w,h)
  }
}
