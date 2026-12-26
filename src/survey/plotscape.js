import {paveFrontage} from './frontagePaving.js'
import {framedSash} from '../core/sash.js'
import {rectangleAt,spatialIndex} from '../core/spatial.js'
import {drawStreet,mitres,recordFlag,laidFlags,profiledStreet} from './streetProfile.js'
import {northOxfordRoads} from '../districts/north/northOxford.js'
import {clementRoads} from '../districts/east/stClements.js'
import {cowleyRoads} from '../districts/east/cowley.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {ebbesRoads} from '../districts/west/ebbes.js'
import {friarsRoads} from '../districts/west/friars.js'
import {crossStreets} from './stCrossSurvey.js'
import {banburyExtension} from './summertown.js'
import {banburyNorth,manorRoads} from './manorRoads.js'
import {mansfieldRoads} from '../colleges/mansfield.js'
import {linkRoads} from '../districts/east/clemLink.js'
import {marstonLink} from './marstonSurvey.js'
import {osneyRoads,osneyDeck} from '../districts/west/osney.js'
import {cowley,iffley,clements,cowleyPlace,plainKerbs,plainStreets,plainRoads} from './plainSurvey.js'
import {botanicRoads} from './botanicSurvey.js'
import {jerichoRoads} from '../districts/west/jericho.js'
import {walton} from './canalSurvey.js'
import {banbury,gilesRoads} from './gilesSurvey.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {heightAt} from '../landscape/terrain.js'
import {aldatesLine,world,grid,angle} from './southRoads.js'
import {outlines,streets} from './plan.js'
import {upperHigh,lowerHigh,eastStreets} from './eastSurvey.js'
import {marketRoads} from './marketSurvey.js'
import {thomasRoads} from './thomasSurvey.js'
import {castleRoads,northRoads} from './castleSurvey.js'
import {plots} from '../data/plots.js'

// Build the occupancy mask in sheet metres before committing any secondary
// ranges. A hand-modelled footprint or a surveyed carriageway always wins.
const cols=2350,rows=2270
function* centralPlots(s){
  const canvas=document.createElement('canvas')
  canvas.width=cols;canvas.height=rows
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.setTransform(2,0,0,2,850,1280)
  g.lineJoin=g.lineCap='round'
  let n=0
  for(const street of streets){
    if(++n%64===0)yield
    drawStreet(g,street,1,.9)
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
  const mask=new Uint8Array(Math.ceil(cols*rows/8))
  for(let y=0;y<rows;y+=128){
    yield
    const rgba=g.getImageData(0,y,cols,Math.min(128,rows-y)).data
    for(let j=3,key=y*cols;j<rgba.length;j+=4,key++){
      if(rgba[j]>64)mask[key>>3]|=1<<(key&7)
    }
  }
  canvas.width=canvas.height=0
  return yield* buildPlots(s,mask)
}

// A local workshop has only part of the exclusion mask. Use the centres
// accepted by a full survey and reconstruct both solids and walking cells.
export function* buildPlots(s,mask,accepted){
  // Road and frontage exclusions are only used during construction.
  // Keep one bit per accepted half-metre cell for the walking test.
  let n=0
  const cells=new Uint8Array(Math.ceil(cols*rows/8))
  const index=(a,b)=>Math.floor((a+425)*2)+cols*Math.floor((b+640)*2)
  const palette=['#b4a384','#a2644f','#bcac91','#c7b692','#91523e']
  for(const [a,b,bearing,w,d,ridge] of plots){
    if(accepted){
      if(!accepted.has(a+','+b))continue
    }else if(++n%32===0)yield
    const rad=bearing*Math.PI/180,c=Math.cos(rad),t=Math.sin(rad)
    const minX=w*Math.abs(c)/2+d*Math.abs(t)/2,minZ=w*Math.abs(t)/2+d*Math.abs(c)/2
    if(a-minX< -425||a+minX>750||b-minZ< -640||b+minZ>495)continue
    const occupied=[]
    let blocked=false
    for(let i=-w/2;i<w/2&&!blocked;i+=.45)for(let j=-d/2;j<d/2;j+=.45){
      const key=index(a+c*i-t*j,b+t*i+c*j)
      if(((mask?.[key>>3]??0)|cells[key>>3])&(1<<(key&7))){blocked=true;break}
      occupied.push(key)
    }
    if(blocked)continue
    for(const key of occupied)cells[key>>3]|=1<<(key&7)
    const point=(i,j)=>world(a+c*i-t*j,b+t*i+c*j)
    if(accepted){
      s.footprint(...point(0,0),w,d,-rad-angle)
      accepted.delete(a+','+b)
    }else outlines.push([point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)])
    const seed=Math.round(Math.abs(a*13+b*23)),col=palette[seed%palette.length]
    const building=s.level(a,b)
    const rise=Math.min(d*.28,ridge*.29),h=ridge-rise
    function part(i,y,j,W,H,D,tint,pitch=0){
      const [x,z]=point(i,j)
      building.box(x,y,z,W,H,D,tint,-rad-angle,0,pitch)
    }
    part(0,h/2-.45,0,w,h+.9,d,col)
    for(const k of [-1,1]){
      const [cx,cz]=point(k*(w/2-.13),0)
      building.gable(cx,h,cz,.26,rise,d,col,-rad-angle)
      part(0,h+rise/2,k*d/4,w+.23,.21,Math.hypot(rise,d/2)+.35,seed%4?'#514f4e':'#824d38',k*Math.atan2(rise,d/2))
      const count=Math.floor(w/3)
      for(let j=0;j<count;j++){
        const x=w*((j+.5)/count-.5)
        for(let y=h-1.62;y>1;y-=3.13){
          framedSash(part,x,y,k*d/2,1.08,1.59,'#354344','#ddd1b9','#baa887',seed%3?2:1,2,k)
        }
      }
    }
    for(let i=3;i<w;i+=9){
      part(i-w/2,ridge+.28,0,.85,2.16,1.23,'#87523f')
      part(i-w/2,ridge+1.37,0,1,.16,1.36,'#c79975')
    }
  }
  return cells
}

// Keep the built plot mask and the survey line identities used by walkers.
export function installPlots({index},cells,paths){
  if(cells)index.cells=cells
  for(const [id,lanes] of paths)index.footways.set(streets[id][0],lanes)
}
// Store each slab once, even where it touches several cells. A street query
// only needs numeric offsets, without a separate JS array per paving stone.
function indexFlag({flags,slabs},x,z,c,t,w,d,side){
  const offset=slabs.length,r=Math.hypot(w,d)
  slabs.push(x,z,c,t,w,d,side)
  for(let m=Math.floor((x-r)/5);m<=Math.floor((x+r)/5);m++)for(let n=Math.floor((z-r)/5);n<=Math.floor((z+r)/5);n++){
    const key=m*4096+n
    if(!flags.has(key))flags.set(key,[])
    flags.get(key).push(offset)
  }
}

export function plotIndex(){
  const index={flags:new Map(),slabs:[],footways:new Map()}
  const {flags,slabs,footways}=index
  function inPlot(a,b){
    if(!index.cells||a< -425||a>=750||b< -640||b>=495)return false
    const i=Math.floor((a+425)*2)+2350*Math.floor((b+640)*2)
    return !!(index.cells[i>>3]&(1<<(i&7)))
  }
  let active=slabs
  function flagAt(x,z,clearance=0,sin,cos){
    if(index.survey){
      const table=rectangleAt(index.survey,x,z,clearance,sin,cos)
      if(!table)return -1
      active=table.values
      return table.hit
    }
    const nearby=flags.get(Math.floor(x/5)*4096+Math.floor(z/5))
    if(nearby)for(let j=0;j<nearby.length;j++){
      const i=nearby[j],dx=x-slabs[i],dz=z-slabs[i+1],c=slabs[i+2],t=slabs[i+3]
      if(sin!==undefined&&(!slabs[i+6]||Math.abs(t*cos-c*sin)<=.85))continue
      if(Math.abs(dx*c-dz*t)<slabs[i+4]&&Math.abs(dx*t+dz*c)<slabs[i+5]-clearance)return i
    }
    return -1
  }
  function pavement(x,z,clearance){
    return flagAt(x,z,clearance)>=0 ? .09 : 0
  }
  // Signed offset from the walking line to the carriageway side of
  // the kerb. Reject transverse flags at intersecting streets.
  function kerb(x,z,sin,cos){
    const i=flagAt(x,z,0,sin,cos)
    if(i<0)return
    const a=active[i],b=active[i+1],c=active[i+2],t=active[i+3],half=active[i+5],k=active[i+6]
    const alignment=t*cos-c*sin
    if(k&&Math.abs(alignment)>.85)return (-k*(half+.19)-(x-a)*t-(z-b)*c)/alignment
  }
  return {inPlot,pavement,footways,kerb,index}
}

// A side street cuts the flags only inside its painted quadrilateral.
// Intersect a stone run with all four half planes, including the end
// faces. Extending a line past a T junction can erase the opposite walk.
function roadFaces(a,b,x,z,start,end,p,q){
  const corners=[[a-p[0]*start,b-p[1]*start],[x-q[0]*end,z-q[1]*end],
    [x+q[0]*end,z+q[1]*end],[a+p[0]*start,b+p[1]*start]]
  return corners.map(([u,v],i)=>{
    const [r,s]=corners[(i+1)%4]
    return {u,v,nx:v-s,nz:r-u}
  })
}

// The measured kerb stays fixed. Stop the outer edge at a projecting
// frontage, using the same clipped width for rendering and walking.
function frontageLimits(){
  const walls=spatialIndex(12)
  for(const poly of outlines){
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
    walls.add(poly,Math.min(...xs)-1,Math.min(...zs)-1,Math.max(...xs)+1,Math.max(...zs)+1)
  }
  return (x,z,c,s,width,side)=>{
    const a=x-side*s*width/2,b=z-side*c*width/2
    let limit=width
    for(const poly of walls.at(x,z)??[]){
      let inside=false
      for(let j=poly.length-1,i=0;i<poly.length;j=i++){
        const [X,Z]=poly[j],[u,v]=poly[i],dx=u-X,dz=v-Z
        if((Z>b)!==(v>b)&&a<X+(b-Z)*dx/dz)inside=!inside
        const along=dx*c-dz*s
        if(Math.abs(along)<.001)continue
        const t=((a-X)*c-(b-Z)*s)/along
        if(t<0||t>1)continue
        const d=side*((X+t*dx-a)*s+(Z+t*dz-b)*c)
        if(d>0&&d<limit)limit=d
      }
      if(inside)return 0
    }
    return limit
  }
}

// A later Oxford build adds to the same indexes held by the map, walking
// camera and route planner. Only the newly painted flags enter its group.
export function plotscape(scene,localWindrush=false,previous){
  const steps=plotscapeSteps(scene,localWindrush,previous)
  for(;;){
    const step=steps.next()
    if(step.done)return step.value
  }
}

export function* plotscapeSteps(scene,localWindrush=false,previous){
  const group=new T.Group(),s=workshop(group)
  group.userData.surveyed=true
  const result=previous??plotIndex(),{index}=result
  if(!localWindrush)index.cells=yield* centralPlots(s)
  // The tram rails and flagstones share the OS centreline. Intersect the
  // offset lines at bends so the kerb stays continuous on the outside.
  // Index segments by easting so each flagstone run only tests nearby
  // junctions. Include the full width and mitre allowance in each band.
  const limit=frontageLimits(),bands=new Map()
  const band=x=>Math.floor(x/64)
  let n=0
  for(const [line,w,,sections] of streets){
    if(++n%64===0)yield
    const normals=mitres(line)
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],da=line[j][0]-a,db=line[j][1]-b
      const pad=w/2+10
      const start=sections?sections[j-1].width/2:w/2,end=sections?sections[j].width/2:start
      const segment={line,a,b,da,db,length2:da*da+db*db,r:Math.max(start,end),
        faces:roadFaces(a,b,a+da,b+db,start,end,normals[j-1],normals[j])}
      for(let k=band(Math.min(a,a+da)-pad);k<=band(Math.max(a,a+da)+pad);k++){
        if(!bands.has(k))bands.set(k,[])
        bands.get(k).push(segment)
      }
    }
  }
  for(const flag of laidFlags)indexFlag(index,...flag)
  laidFlags.length=0
  // Only flags left after clipping at intersections support feet and the camera.
  const {footways}=index
  // Bake the road furniture into world space. Keep vertical edges plumb,
  // fitting a plane to the four corners. Split only where a change of grade
  // would leave a visible gap between that plane and the terrain triangles.
  const paving=workshop(group,true),transform=new T.Matrix4()
  function slab(x,y,z,dx,dz,wx,wz,h,color){
    const a=heightAt(x-dx-wx,z-dz-wz),b=heightAt(x+dx-wx,z+dz-wz)
    const c=heightAt(x-dx+wx,z-dz+wz),d=heightAt(x+dx+wx,z+dz+wz)
    const mid=heightAt(x,z),base=(a+b+c+d)/4
    const length2=dx*dx+dz*dz,width2=wx*wx+wz*wz
    if(Math.max(length2,width2)>.01&&Math.max(Math.abs(mid-base),Math.abs(a+d-b-c)/4,
        Math.abs(heightAt(x-dx,z-dz)-(a+c)/2),Math.abs(heightAt(x+dx,z+dz)-(b+d)/2),
        Math.abs(heightAt(x-wx,z-wz)-(a+b)/2),Math.abs(heightAt(x+wx,z+wz)-(c+d)/2))>.008){
      for(const k of [-.5,.5]){
        if(length2>=width2)slab(x+k*dx,y,z+k*dz,dx/2,dz/2,wx,wz,h,color)
        else slab(x+k*wx,y,z+k*wz,dx,dz,wx/2,wz/2,h,color)
      }
      return
    }
    transform.set(2*dx,0,2*wx,x, (b+d-a-c)/2,h,(c+d-a-b)/2,base+y, 2*dz,0,2*wz,z, 0,0,0,1)
    paving.boxMatrix(transform,color)
  }
  // Tramways Order 1886, route 11. St Aldate’s already has individual
  // flags and Folly Bridge carries its own rails above both channels.
  const aldatesTrack=[[...aldatesLine.slice(0,-3),[433.89,922]],9.2]
  const bridgeApproach=profiledStreet([[440.26,996,9.2,1.94,1.94],[443,1010,9.2,1.94,1.94],[448,1095,7.6,1.4,2.3]],true)
  const rails=[banbury,banburyNorth,cowleyRoads[0],aldatesTrack,bridgeApproach,abingdonRoads[0],marketRoads[0],marketRoads[2],marketRoads[8],upperHigh,lowerHigh,cowley]
  const slabs=['#b3a892','#baaf99','#afa48f','#b9ab93','#bdb29c']
  // Outside return on the North Street / East Street bend. The two
  // square street ends leave the outer quadrant between them unpaved.
  const islandReturn=Array.from({length:9},(_,i)=>{
    const a=-.084-i*(Math.PI/2-.034)/8
    return [-699.4+2.65*Math.cos(a),294.3+2.65*Math.sin(a)]
  })
  const edges=[...plainKerbs,islandReturn].map(line=>[line,0])
  const wide=([,width])=>width>=4.5
  const paved=new Set([
    ...clementRoads.filter(wide),...cowleyRoads.filter(wide),aldatesTrack,bridgeApproach,
    ...grandpontRoads.filter(wide),...hinkseyRoads.filter(wide),...abingdonRoads,
    ...friarsRoads.filter(wide),...ebbesRoads.filter(wide),...crossStreets,
    ...northOxfordRoads.filter(wide),...manorRoads.filter(wide),...mansfieldRoads.slice(0,2),
    walton,marstonLink[0],...linkRoads.filter(([,w])=>w>=5),
    ...osneyRoads.filter(([,w,stone])=>stone&&w>=5),...jerichoRoads,...marketRoads,
    ...gilesRoads.filter(([,w])=>w>4),...eastStreets,...plainStreets,...plainRoads.slice(6,12),
    ...edges,...thomasRoads.filter(wide),castleRoads[1],
    ...northRoads.filter(([,width,stone],i)=>i<7||stone&&width>=4.5)
  ])
  for(const street of streets)if(street[3]?.some(p=>p.pavements||p.left||p.right))paved.add(street)
  for(const street of paved){
    const windrush=street[0][0][0]<= -11000
    if(localWindrush&&!windrush||previous&&windrush)continue
    const [line,width,,sections]=street,osney=osneyRoads.includes(street)
    const walk=width?Math.min(2.26,width*.19):1.73
    const offsets=mitres(line)
    const sides=[-1,1].map(k=>line.map((_,i)=>{
      const section=sections?.[i]
      const r=section?section.width/2:width/2
      const w=section?Math.max(0,section[k<0?'left':'right']-.19):walk
      const offset=k*(r+.19+w/2)
      return {kerb:k*(r+.095),offset,w}
    }))
    // Lay both sides from the fixed kerb outwards. Keep corresponding
    // stations on opposite sides for diagonal journeys across the road.
    const guides=sides.map(side=>side.some(p=>p.w>5)?[-1,1]:[0])
    const paths=guides.map(lanes=>lanes.map(()=>[]))
    const walks=[null,null]
    const walking=width&&street!==aldatesTrack&&line!==aldatesLine
    if(walking)footways.set(line,paths)
    for(let i=1;i<line.length;i++){
      // The hand-laid St Aldate's flags start at southing 345.
      // Clip the first section to the Queen Street and High junction.
      if(line===aldatesLine&&i>1)break
      yield
      const [a,b]=line[i-1],[A,B]=line[i]
      const near=[],reach=width/2+10
      if(width)for(let k=band(Math.min(a,A)-reach);k<=band(Math.max(a,A)+reach);k++){
        for(const e of bands.get(k)??[])if(e.line!==line&&
          !(street===lowerHigh&&e.line===botanicRoads[1][0])&&
          Math.max(e.a,e.a+e.da)+e.r+reach>=Math.min(a,A)&&Math.min(e.a,e.a+e.da)-e.r-reach<=Math.max(a,A)&&
          Math.max(e.b,e.b+e.db)+e.r+reach>=Math.min(b,B)&&Math.min(e.b,e.b+e.db)-e.r-reach<=Math.max(b,B)&&!near.includes(e))near.push(e)
      }
      const cuts=[[],[]]
      function strip(offset,y,h,startWidth,col,rail=false,endOffset=offset,endWidth=startWidth,side=0){
        const x=a+offset*offsets[i-1][0],z=b+offset*offsets[i-1][1]
        const dx=A+endOffset*offsets[i][0]-x,dz=B+endOffset*offsets[i][1]-z
        const len=Math.hypot(dx,dz),count=Math.ceil(len/(rail?2:1.18)),step=len/count
        const turn=-angle-Math.atan2(dz,dx),cos=Math.cos(turn),sin=Math.sin(turn)
        for(let j=0;j<count;j++){
          let t=(j+.5)/count
          // A taper changes depth, never the bearing of the flags.
          const span=startWidth+t*(endWidth-startWidth)
          const lateral=side*(.095+span/2)
          const centreX=x+t*dx-lateral*dz/len,centreZ=z+t*dz+lateral*dx/len
          if(osney&&osneyDeck(a+t*(A-a),b+t*(B-b))!==null)continue
          // Trim the stone at the crossing instead of losing a whole flag.
          // At narrow yard entries the pavement continues past a low kerb.
          let start=-step/2,end=step/2,crossover=false
          if(!rail)for(const e of near){
            const u=centreX-e.a,v=centreZ-e.b
            const f=Math.max(0,Math.min(1,(u*e.da+v*e.db)/e.length2))
            if((u-f*e.da)**2+(v-f*e.db)**2>(e.r*1.2+(step+span)/2)**2)continue
            if(e.r<1.65){crossover=true;continue}
            for(const across of [-span/2,0,span/2]){
              const X=centreX-across*dz/len,Z=centreZ+across*dx/len
              let lo=start,hi=end
              for(const {u,v,nx,nz} of e.faces){
                const gap=(X-u)*nx+(Z-v)*nz,slope=(dx*nx+dz*nz)/len
                if(slope>1e-6)lo=Math.max(lo,-gap/slope)
                else if(slope< -1e-6)hi=Math.min(hi,-gap/slope)
                else if(gap<0)hi=lo
                if(hi<=lo)break
              }
              if(hi<=lo)continue
              if(lo-start>end-hi)end=lo
              else start=hi
            }
            if(end-start<.12)break
          }
          const length=end-start
          if(length<.12)continue
          t+=(start+end)/(2*len)
          const half=(length+(rail?.025:-.013))*.5
          const u=x+t*dx,v=z+t*dz,full=startWidth+t*(endWidth-startWidth)
          const shift=side*(.095+full/2)
          let [X,Z]=world(u-shift*dz/len,v+shift*dx/len)
          const w=side?limit(X,Z,cos,sin,full,side):full
          if(walking&&side&&full-w>.08)cuts[side<0?0:1].push({t,w})
          if(w<.05&&!rail)continue
          X+=side*sin*(w-full)/2
          Z+=side*cos*(w-full)/2
          if(!rail&&w>.2){
            recordFlag?.(X,Z,turn,half*2,w,side,line)
            indexFlag(index,X,Z,cos,sin,length/2,w/2,side)
          }
          const drop=crossover&&w<=.2?.03:0
          const rows=col?1:Math.max(1,Math.round(w/1.35)),depth=w/rows
          for(let row=0;row<rows;row++){
            const shift=(row+.5)*depth-w/2
            slab(X+sin*shift,y-drop,Z+cos*shift,cos*half,-sin*half,sin*depth/2,cos*depth/2,
              h,col||slabs[(i*7+j*3+row)%slabs.length])
          }
        }
      }
      for(const k of [-1,1]){
        // WMRA, Kingston Road, 1905 postcard. Horse tram terminus at Leckford Road.
        // Oxford History, Summertown postcard c.1905. The northern
        // loop ends opposite South Parade. Its length is approximate.
        function track(start,end){
          strip(start+k*.61,.014,.028,.104,'#443b33',true,end+k*.61)
          strip(start+k*.63,.031,.009,.037,'#aaa9a1',true,end+k*.63)
        }
        if(rails.includes(street)||street===walton&&b> -865)track(0,0)
        if(street===banburyExtension&&b> -2649){
          if(b> -2591)track(0,0)
          else for(const side of [-1,1])track(b===-2591?0:side*1.31,B===-2649?0:side*1.31)
        }
        if(street===aldatesTrack)continue
        if(!width&&k<0 || street===cowley&&i<=10 || street===iffley&&i<=2 ||
          street===cowleyPlace&&i<=2 || street===clements&&i<=(k>0?5:4))continue
        const h=k<0?0:1,run=sections?.[i-1].pavements?.[h?'right':'left']
        if(run){
          if(i===run.first+1){
            const path=paveFrontage(paving,run,slabs,(x,z,c,t,length,w)=>{
              indexFlag(index,x,z,c,t,length/2+.004,w/2,k)
              recordFlag?.(x,z,Math.atan2(t,c),length,w,k,line)
            })
            walks[h]={...run,path}
          }
          continue
        }
        walks[h]=null
        const side=sides[h],from=side[i-1],to=side[i]
        if(!from.w&&!to.w)continue
        strip(from.kerb,.06,.12,.19,'#c6bba4',false,to.kerb)
        strip(width?from.kerb:from.offset,.045,.09,from.w,null,false,width?to.kerb:to.offset,to.w,width?k:0)
      }
      if(!walking)continue
      const length=Math.hypot(A-a,B-b)
      // Keep the opposite walk paired station for station for crossings.
      const intervals=walks.some(Boolean)||cuts.some(side=>side.length)?Math.max(1,Math.ceil(length/2)):1
      for(let j=i===1?0:1;j<=intervals;j++){
        const t=j/intervals
        for(let h=0;h<2;h++){
          if(walks[h]){
            const {first,last,path}=walks[h]
            const point=path((i-1-first+t)/(last-first))
            for(const lane of paths[h])lane.push(point)
            continue
          }
          const from=sides[h][i-1],to=sides[h][i],sign=h?1:-1
          let w=from.w+t*(to.w-from.w)
          // Blend into and out of the clipped cross section. Missing
          // stones at side roads are crossings, not frontage constraints.
          for(const cut of cuts[h])w=Math.min(w,cut.w+.65*Math.abs(t-cut.t)*length)
          for(const [l,lane] of guides[h].entries()){
            const d=sign*(.095+w/2)+lane*Math.max(0,w/2-1.35)
            const u=from.kerb+d,v=to.kerb+d
            paths[h][l].push(world(
              (1-t)*(a+offsets[i-1][0]*u)+t*(A+offsets[i][0]*v),
              (1-t)*(b+offsets[i-1][1]*u)+t*(B+offsets[i][1]*v)))
          }
        }
      }
    }
  }
  yield* paving.finishSteps()
  yield* s.finishSteps()
  scene.add(group)
  return result
}
