import {streetCourse} from './roadCurves.js'
import {preview,queries,recorder} from '../core/inspection.js'
import {pavingStones} from './frontagePaving.js'
import {carfaxTram} from './carfaxTram.js'
import {deckStart,deckEnd} from './folly.js'
import {pavementArchive} from './pavementArchive.js'
import {pavementPlan,distance,mix} from './pavementPlan.js'
import {plotIndex,plotGrid,plotCell} from './plotIndex.js'
import {drawPlot} from './plotArchitecture.js'
import {detailRanges} from '../core/placement.js'
import {drawStreet,laidFlags} from './streetProfile.js'
import {northOxfordRoads} from './northStreetSurvey.js'
import {clementRoads,cowleyRoads,linkRoads} from './eastStreetSurvey.js'
import {hinkseyRoads,grandpontRoads,abingdonRoads} from './southStreetSurvey.js'
import {ebbesRoads,jerichoRoads,friarsRoads} from './westStreetSurvey.js'
import {crossStreets} from './stCrossSurvey.js'
import {banburyExtension} from './summertown.js'
import {banburyNorth,manorRoads} from './manorRoads.js'
import {mansfieldRoads} from './centralStreetSurvey.js'
import {marstonLink} from './marstonSurvey.js'
import {osneyRoads} from '../districts/west/osneyStreets.js'
import {castleMillDeck} from '../districts/west/castleMillBridgeLevels.js'
import {canalDeck} from '../water/canalLevels.js'
import {osneyDeck} from '../districts/west/osneyLevels.js'
import {cowley,iffley,clements,cowleyPlace,churchWalk,depotRoad,plainStreets,plainRoads} from './plainSurvey.js'
import {botanicRoads} from './botanicSurvey.js'
import {walton} from './canalSurvey.js'
import {gilesAvenue,gilesRoads} from './gilesSurvey.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {siteBlocks,yardBlocks,southBlocks} from '../world/obstacles.js'
import {carriagewayHeight} from '../landscape/terrain.js'
import {aldatesStreet,world,grid,angle} from './southRoads.js'
import {outlines,streets} from './plan.js'
import {lowerHigh,eastStreets,garageEntrance} from './eastSurvey.js'
import {marketRoads,cartEntrance} from './marketSurvey.js'
import {thomasRoads} from './thomasSurvey.js'
import {broadCarriageway,broadEnd,castleRoads,northRoads} from './castleSurvey.js'
import {plots} from '../data/plots.js'

// Build the occupancy mask in sheet metres before committing any secondary
// ranges. A hand-modelled footprint or a surveyed carriageway always wins.
const {cols,rows,cellBytes,west,north,east,south,scale}=plotGrid

// The compiler recipe covers the canvas, fixed clearances, projection,
// plot list and rasterizer. Keep the varying inputs in drawing order,
// including every profile width and every boundary between polygons.
function plotInputs(){
  const courses=streets.map(streetCourse)
  let size=2
  for(const [line,,,sections] of courses)size+=3+line.length*(sections?3:2)
  for(const points of outlines)size+=1+2*points.length
  const data=new Float64Array(size)
  let i=0
  data[i++]=streets.length
  data[i++]=outlines.length
  for(const [line,width,,sections] of courses){
    data[i++]=line.length
    data[i++]=width
    data[i++]=sections?1:0
    for(let j=0;j<line.length;j++){
      data[i++]=line[j][0]
      data[i++]=line[j][1]
      if(sections)data[i++]=sections[j].width
    }
  }
  for(const points of outlines){
    data[i++]=points.length
    for(const [x,z] of points){
      data[i++]=x
      data[i++]=z
    }
  }
  return data
}
function readPlots(buffer){
  const bytes=new Uint8Array(buffer),decisions=bytes.subarray(cellBytes)
  if(bytes.length!==cellBytes+plots.length||decisions.some(value=>value>1)||
      bytes[cellBytes-1]>>((cols*rows)%8||8))throw Error('Invalid plot plan')
  return {cells:bytes.subarray(0,cellBytes),decisions}
}
async function plotPlan(readPlan){
  if(readPlan)return readPlots(await readPlan('/plots'))
  const key=await crypto.subtle.digest('SHA-256',plotInputs())
  const response=await fetch('/plots',{method:'POST',body:key})
  if(!response.ok)throw Error('Plot plan lookup failed: '+response.status)
  if(response.status===200)return readPlots(await response.arrayBuffer())
  return {decisions:new Uint8Array(plots.length)}
}
function* centralPlots(s,readPlan){
  let plan
  if(import.meta.worldCompiler)plan=yield plotPlan(readPlan)
  if(plan?.cells)return yield* buildPlots(s,null,null,plan)
  const mask=yield* exclusionMask()
  const cells=yield* buildPlots(s,mask,null,plan)
  if(plan){
    const response=yield fetch('/plots/save',{method:'POST',body:new Blob([cells,plan.decisions])})
    if(!response.ok)throw Error('Plot plan save failed: '+response.status)
  }
  return cells
}
function* exclusionMask(){
  const canvas=document.createElement('canvas')
  canvas.width=cols;canvas.height=rows
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.setTransform(scale,0,0,scale,-west*scale,-north*scale)
  g.lineJoin=g.lineCap='round'
  let n=0
  for(const street of streets){
    if(++n%64===0)yield
    drawStreet(g,streetCourse(street),1,.9)
  }
  for(const poly of outlines){
    if(++n%256===0)yield
    g.beginPath()
    for(const p of poly)g.lineTo(...grid(...p))
    g.closePath();g.fill()
  }
  // Keep the market halls, castle, colleges and mapped open spaces intact.
  for(const rect of [[447,37,303,254],[561,-47,189,84],[540,275,210,117],[425,99,66,153],[350,127,82,51],[235,501,117,53],[-241,-96,189,171],[65,-127,148,102],[136,-10,94,64],[174,174,83,110],[95,191,85,109],[127,290,38,26],[217,156,52,87],[-292,207,46,18],[-101,280,185,150],[281,123,142,85],[146,335,43,27],[280,347,385,150],[-425,314,70,63]])g.fillRect(...rect)
  // Keep the college grounds and the pre-library Broad Street plots open.
  g.beginPath()
  for(const p of [[262,-93],[479,-156],[514,-65],[540,-14],[550,19],[485,55],[417,87],[294,121],[266,109],[280,62]])g.lineTo(...p)
  g.closePath();g.fill()
  for(const grounds of [
    // Worcester Street fig.10 (1900). The triangular garden north of
    // Gloucester Lane is still open, before the later infill on Beaumont.
    [[-37,5],[-11,1],[4,.4],[6,8],[-32,32],[-36,28]],
    // OS 1900 and St Peter's HIA p5. Leave the schoolyards and
    // parish gardens open, before the interwar college ranges and
    // the later halls beside Wesley. Keep the wharf cart yards clear.
    [[-71,142],[44,154],[107,142],[130,184],[183,327],[195,364],
      [136,353],[47,301],[-78,240],[-147,213],[-151,155]],
    // Frewin and the shop courts between Cornmarket and New Inn Hall Street.
    [[132,195],[194,170],[245,152],[270,148],[301,231],[333,323],[278,348],[194,368]],
    // The Market block, including the open yards off the Golden Cross and Turl.
    [[301,231],[372,206],[437,170],[461,251],[461,291],[333,323]],
    // Castle Ditch, the schools and the courts behind Queen Street.
    [[-74,392],[48,351],[165,366],[285,355],[294,495],[-74,495]],
    // The hand-traced courts and gardens west of St Giles replace the
    // later ranges on the plate, including the two twentieth-century quads.
    [[-84,-389],[95,-450],[206,-40],[-44,-7],[-60,-233]],
    [[-119,-453],[-16,-533],[61,-571],[75,-539],[36,-523],[45,-459],[-90,-408]],
    // Remove the later Infirmary extensions and the modern college blocks.
    [[-306,-640],[150,-640],[157,-505],[99,-498],[64,-554],[-117,-448]],
    [[699,-141],[739,-141],[739,-54],[699,-54]],
    // The Savile Road school and its neighbours post-date 1897.
    [[550,-360],[750,-465],[750,-143],[623,-146],[566,-308]],
    [[-425,-640],[-271,-640],[-143,-489],[-63,-366],[-48,-157],[-177,-118],[-268,38],[-425,-61]],
    [[-425,-62],[-285,27],[-118,125],[-142,157],[-327,211],[-425,239]],
    [[215,-250],[244,-109],[311,-98],[484,-154],[429,-281],[329,-242],[273,-220],[270,-251]],
    [[538,-56],[451,-300],[546,-345],[629,-177],[656,-59]],
    [[226,-500],[342,-530],[403,-350],[340,-318],[316,-363],[226,-440]],
    [[245,-640],[750,-640],[750,-462],[434,-310],[358,-525]],
    [[112,-507],[222,-501],[238,-433],[265,-410],[316,-363],[257,-288],[213,-248],[160,-245],[123,-413]]
  ]){
    g.beginPath()
    for(const p of grounds)g.lineTo(...p)
    g.closePath();g.fill()
  }
  // Save only the exclusion bit. Reading the entire RGBA sheet at once
  // holds an extra 21 MB for the duration of the infill pass.
  const mask=new Uint8Array(cellBytes)
  for(let y=0;y<rows;y+=128){
    yield
    const rgba=g.getImageData(0,y,cols,Math.min(128,rows-y)).data
    for(let j=3,key=y*cols;j<rgba.length;j+=4,key++){
      if(rgba[j]>64)mask[key>>3]|=1<<(key&7)
    }
  }
  canvas.width=canvas.height=0
  return mask
}

// A local workshop has only part of the exclusion mask. Use the centres
// accepted by a full survey and reconstruct both solids and walking cells.
export function* buildPlots(s,mask,accepted,plan){
  // Road and frontage exclusions are only used during construction.
  // Keep one bit per accepted half-metre cell for the walking test.
  const cells=plan?.cells??new Uint8Array(cellBytes),occupied=[]
  for(let row=0;row<plots.length;row++){
    const [a,b,bearing,w,d]=plots[row]
    if(accepted){
      if(!accepted.has(a+','+b))continue
    }else if((row+1)%32===0)yield
    // A plan identifies the exact candidate, even when two proposals
    // share a centre. Always rebuild geometry at the current ground level.
    if(plan?.cells&&!plan.decisions[row])continue
    const rad=bearing*Math.PI/180,c=Math.cos(rad),t=Math.sin(rad)
    if(!plan?.cells){
      const minX=w*Math.abs(c)/2+d*Math.abs(t)/2,minZ=w*Math.abs(t)/2+d*Math.abs(c)/2
      if(a-minX<west||a+minX>east||b-minZ<north||b+minZ>south)continue
      let count=0
      let blocked=false
      for(let i=-w/2;i<w/2&&!blocked;i+=.45)for(let j=-d/2;j<d/2;j+=.45){
        const key=plotCell(a+c*i-t*j,b+t*i+c*j)
        if(((mask?.[key>>3]??0)|cells[key>>3])&(1<<(key&7))){blocked=true;break}
        occupied[count++]=key
      }
      if(blocked)continue
      for(let i=0;i<count;i++){
        const key=occupied[i]
        cells[key>>3]|=1<<(key&7)
      }
      if(plan)plan.decisions[row]=1
    }
    const point=(i,j)=>world(a+c*i-t*j,b+t*i+c*j)
    if(accepted){
      s.footprint(...point(0,0),w,d,-rad-angle)
      accepted.delete(a+','+b)
    }else{
      const polygon=[point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)]
      recorder?.mark(polygon)
      outlines.push(polygon)
    }
    drawPlot(s,plots[row])
  }
  return cells
}

// A traced corner can turn through several stations of the carriageway.
// Share its measured points between the stonework and street entrances.
function tracedWalk({points,crossings},line,side,paving,between){
  const walk=[],at=[0]
  let previous
  for(const [wall,kerb] of points){
    const edge=world(...kerb),front=world(...wall),next={edge,front,span:distance(edge,front),boundary:'trace',crossings}
    const p=mix(edge,front,.53)
    if(previous){
      // Cut round projecting sills without extending beyond the trace.
      paving.run(between(line,previous,next),line,side)
      at.push(at.at(-1)+distance(walk.at(-1),p))
    }
    walk.push(p)
    previous=next
  }
  return fraction=>{
    const d=at.at(-1)*fraction
    let j=1
    while(j<at.length-1&&at[j]<d)j++
    return mix(walk[j-1],walk[j],(d-at[j-1])/(at[j]-at[j-1]))
  }
}

// A later Oxford build adds to the same indexes held by the map, walking
// camera and route planner. Only the newly painted flags enter its group.
export function plotscape(scene,western=false,previous,worldBlocks,districts){
  const steps=plotscapeSteps(scene,western,previous,worldBlocks,districts)
  for(;;){
    const step=steps.next()
    if(step.done)return step.value
  }
}

export function* plotscapeSteps(scene,western=false,previous,worldBlocks=[],districts=[siteBlocks,yardBlocks,southBlocks,...(queries?.districts??[])],readPlan){
  const group=new T.Group(),s=workshop(group)
  group.userData.surveyed=true
  const result=previous??plotIndex(),{index}=result
  // Local workshops reconstruct accepted plots separately via buildPlots.
  if(!preview&&!western)index.cells=yield* centralPlots(s,readPlan)
  if(!readPlan)for(const flag of laidFlags)index.hand(...flag)
  laidFlags.length=0
  const {footways}=index
  // Bake the road furniture into world space. Keep vertical edges plumb,
  // fitting a plane to the four corners. Split only where a change of grade
  // would leave a visible gap between that plane and the terrain triangles.
  // Only the drawing pass emits flags, channels and tram rails. The
  // survey still resolves the bed, crossing slopes and walking anchors.
  const paving=import.meta.worldCompiler&&!readPlan?null:workshop(group,true)
  const transform=new T.Matrix4()
  function slab(x,y,z,dx,dz,wx,wz,h,color){
    const a=carriagewayHeight(x-dx-wx,z-dz-wz),b=carriagewayHeight(x+dx-wx,z+dz-wz)
    const c=carriagewayHeight(x-dx+wx,z-dz+wz),d=carriagewayHeight(x+dx+wx,z+dz+wz)
    const mid=carriagewayHeight(x,z),base=(a+b+c+d)/4
    const length2=dx*dx+dz*dz,width2=wx*wx+wz*wz
    if(Math.max(length2,width2)>.01&&Math.max(Math.abs(mid-base),Math.abs(a+d-b-c)/4,
        Math.abs(carriagewayHeight(x-dx,z-dz)-(a+c)/2),Math.abs(carriagewayHeight(x+dx,z+dz)-(b+d)/2),
        Math.abs(carriagewayHeight(x-wx,z-wz)-(a+b)/2),Math.abs(carriagewayHeight(x+wx,z+wz)-(c+d)/2))>.003){
      for(const k of [-.5,.5]){
        if(length2>=width2)slab(x+k*dx,y,z+k*dz,dx/2,dz/2,wx,wz,h,color)
        else slab(x+k*wx,y,z+k*wz,dx,dz,wx/2,wz/2,h,color)
      }
      return
    }
    transform.set(2*dx,0,2*wx,x, (b+d-a-c)/2,h,(c+d-a-b)/2,base+y, 2*dz,0,2*wz,z, 0,0,0,1)
    paving.boxMatrix(transform,color)
  }
  // Tramways Order 1886, route 11.
  if(paving&&!western)carfaxTram(paving,preview?scene.userData.near:null)
  // Outside return on the North Street / East Street bend. The two
  // square street ends leave the outer quadrant between them unpaved.
  const islandReturn=Array.from({length:9},(_,i)=>{
    const a=-.084-i*(Math.PI/2-.034)/8
    return [-699.4+2.65*Math.cos(a),294.3+2.65*Math.sin(a)]
  })
  const wide=([,width])=>width>=4.5
  const paved=new Set([
    ...clementRoads.filter(wide),...cowleyRoads.filter(wide),
    ...grandpontRoads.filter(wide),...hinkseyRoads.filter(wide),...abingdonRoads,
    ...friarsRoads.filter(wide),...ebbesRoads.filter(wide),...crossStreets,
    ...northOxfordRoads.filter(wide),...manorRoads.filter(wide),...mansfieldRoads.slice(0,2),
    walton,marstonLink[0],...linkRoads.filter(([,w])=>w>=5),
    ...osneyRoads.filter(([,w,stone])=>stone&&w>=5),...jerichoRoads,
    // The Crown and Golden Cross are shared passages, paved across their
    // mouths on Cornmarket. Neither has raised footways down both walls.
    ...marketRoads.filter(([,w])=>w>=3.3),
    ...gilesRoads.filter(([,w])=>w>4),...eastStreets,...plainStreets,...plainRoads.slice(6,12),
    depotRoad,churchWalk,[islandReturn,0],...thomasRoads.filter(wide),castleRoads[1],
    ...northRoads.filter(([,width,stone],i)=>i<7||stone&&width>=4.5)
  ])
  for(const street of streets)if(street[3]?.some(p=>p.pavements||p.left||p.right))paved.add(street)
  // The archive follows the ordered cuts below. Include the roads singled
  // out by identity for joints, separate kerbs, continuations and decks.
  const approaches=western?streets:[...streets,cartEntrance,garageEntrance]
  const millStreets=new Set([northRoads[1],castleRoads[0],castleRoads[3],castleRoads[7]])
  const layout=import.meta.worldCompiler
    ?yield pavementArchive(western?'/west-pavement':'/pavement',readPlan,outlines,approaches,paved,worldBlocks,districts,[
      gilesAvenue,northRoads[16],aldatesStreet,cowley,iffley,cowleyPlace,clements,
      lowerHigh,botanicRoads[1],broadCarriageway,broadEnd,...osneyRoads,northRoads[2],...millStreets])
    :pavementPlan(outlines,approaches,paved,worldBlocks,districts)
  const {between,section}=layout,stones=pavingStones(paving,readPlan?null:index)
  for(const street of paved){
    const windrush=street[0][0][0]<= -11000
    if(western&&!windrush||previous&&windrush)continue
    const [line,width,,sections]=streetCourse(street),survey=street[0]
    // Hand-laid bridge flags replace both the generated bed and its
    // walking panels. Test only streets that actually cross the span.
    const crossing=osneyRoads.includes(street)?osneyDeck:street===northRoads[2]?canalDeck:
      millStreets.has(street)?castleMillDeck:null
    const {sides,offsets}=section(street),traced=[]
    // The through route shifts west across the head of Magdalen Street
    // island. At Salvin's gate retain the eastern bank of Magdalen Street
    // East as the first cross-section of the St Giles pavement.
    if(street===gilesAvenue){
      const joint=section(northRoads[16]).sides[1].at(-1)
      sides[1][0]={...joint,boundary:sides[1][0].boundary}
    }
    const paths=width&&!readPlan?[[[]],[[]]]:null
    // These are anchors for the navigation graph. The polygons above
    // determine which parts of the pavement can actually be traversed.
    if(paths)footways.set(survey,paths)
    for(let i=1;i<line.length;i++){
      yield
      const [a,b]=line[i-1],[A,B]=line[i]
      if(preview&&!scene.userData.near(a,b,A,B))continue
      const deck=street===aldatesStreet&&b>=deckStart&&B<=deckEnd
      function rail(start,end,y,h,span,tint){
        const x=a+start*offsets[i-1][0],z=b+start*offsets[i-1][1]
        const dx=A+end*offsets[i][0]-x,dz=B+end*offsets[i][1]-z
        const length=Math.hypot(dx,dz),count=Math.ceil(length/2),half=(length/count+.025)*.5
        const turn=-angle-Math.atan2(dz,dx),c=Math.cos(turn),s=Math.sin(turn)
        // Keep head, check lip and bed together. A cut at a change of
        // grade can leave the running head in a shorter distance band.
        const iron={memberBand:detailRanges.indexOf(185),finish:tint}
        for(let j=0;j<count;j++){
          const t=(j+.5)/count,[X,Z]=world(x+t*dx,z+t*dz)
          slab(X,y,Z,c*half,-s*half,s*span/2,c*span/2,h,iron)
        }
      }
      for(const k of [-1,1]){
        // WMRA, Kingston Road, 1905 postcard. Horse tram terminus at Leckford Road.
        // Oxford History, Summertown postcard c.1905. The northern
        // loop ends opposite South Parade. Its length is approximate.
        function track(start,end){
          if(!paving)return
          // Bed the iron into the setts. Leave the dark flangeway
          // between the rubbed outer head and narrower check lip.
          rail(start+k*.61,end+k*.61,-.009,.031,.108,'#372c23')
          rail(start+k*.637,end+k*.637,.009,.015,.047,'#aaa9a1')
          rail(start+k*.568,end+k*.568,.008,.012,.019,'#655548')
        }
        // Leave the approaches to the diamond and both sides of the
        // Folly Bridge loop to the continuous grooved rails.
        if(street===banburyNorth||street===walton&&b> -865||
          street===marketRoads[2]&&i>1||
          street===aldatesStreet&&b>=1033)track(0,0)
        if(street===banburyExtension&&b> -2649){
          if(b> -2591)track(0,0)
          else for(const side of [-1,1])track(b===-2591?0:side*1.31,B===-2649?0:side*1.31)
        }
        if((!width&&k<0)||(street===depotRoad&&k>0))continue
        const h=k<0?0:1,run=sections?.[i-1].pavements?.[h?'right':'left']
        const from=sides[h][i-1],to=sides[h][i]
        const plain=street===cowley&&i<=9||street===iffley&&i===1||
          street===clements&&i<=4
        let anchor
        if(run){
          if(traced[h]?.run!==run)traced[h]={run,point:tracedWalk(run,survey,k,stones,between)}
          anchor=t=>traced[h].point((i-1-run.first+t)/(run.last-run.first))
        }else{
          // The Plain and the outside Osney return have separately
          // digitised kerbs. Respect the authored open carriageway.
          const onDeck=crossing?t=>crossing(a+t*(A-a),b+t*(B-b))!=null:null
          let walk=[]
          if(!width){
            const strip=[{left:from,right:to}]
            stones.run({bed:strip,walk:strip},survey,k)
          }else if(!deck&&!plain){
            // A continuation with its own trace must not cut a second
            // corner out of the approach at the common station.
            const continuation=street===lowerHigh?botanicRoads[1]:street===broadCarriageway&&k<0?broadEnd:null
            const plan=between(survey,from,to,continuation?.[0],onDeck)
            stones.run(plan,survey,k)
            walk=plan.walk
          }
          // Anchors advance along the panels. At a shared end prefer
          // the preceding flag, just as at any other closed interval.
          let panel=0
          anchor=t=>{
            while(panel<walk.length&&t>walk[panel].end)panel++
            const p=walk[panel]?.start<=t?walk[panel]:undefined
            const front=p?mix(p.left.front,p.right.front,(t-p.start)/(p.end-p.start)):mix(from.front,to.front,t)
            return mix(mix(from.edge,to.edge,t),front,.53)
          }
        }
        if(paths){
          const n=Math.ceil(Math.hypot(A-a,B-b)/(run?2:6))
          for(let j=i===1?0:1;j<=n;j++)paths[h][0].push(anchor(j/n))
        }
      }
    }
  }
  if(import.meta.worldCompiler&&layout.finish)yield layout.finish()
  yield* stones.finish()
  if(paving)yield* paving.finishSteps()
  yield* s.finishSteps()
  scene.add(group)
  return result
}
