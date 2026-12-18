import {northOxfordRoads} from '../districts/north/northOxford.js'
import {clementRoads} from '../districts/east/stClements.js'
import {cowleyRoads} from '../districts/east/cowley.js'
import {hinkseyRoads} from '../districts/west/hinksey.js'
import {grandpontRoads} from '../districts/west/grandpont.js'
import {abingdonRoads} from '../districts/west/abingdon.js'
import {ebbesRoads} from '../districts/west/ebbes.js'
import {friarsRoads} from '../districts/west/friars.js'
import {crossStreets} from './stCrossSurvey.js'
import {manorRoads} from './manorRoads.js'
import {mansfieldRoads} from '../colleges/mansfield.js'
import {linkRoads} from '../districts/east/clemLink.js'
import {marstonLink} from './marstonSurvey.js'
import {osneyRoads,osneyDeck} from '../districts/west/osney.js'
import {cowley,iffley,clements,cowleyPlace,plainKerbs,plainStreets,plainRoads} from './plainSurvey.js'
import {botanicRoads} from './botanicSurvey.js'
import {jerichoRoads} from '../districts/west/jericho.js'
import {walton} from './canalSurvey.js'
import {gilesRoads} from './gilesSurvey.js'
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
export function plotscape(scene){
  const group=new T.Group(),s=workshop(group)
  group.userData.surveyed=true
  const cols=2350,rows=2270
  const canvas=document.createElement('canvas')
  canvas.width=cols;canvas.height=rows
  const g=canvas.getContext('2d')
  g.setTransform(2,0,0,2,850,1280)
  g.lineJoin=g.lineCap='round'
  for(const [line,w] of streets){
    g.beginPath()
    for(const [a,b] of line)g.lineTo(a,b)
    g.lineWidth=w+1.8;g.stroke()
  }
  for(const poly of outlines){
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
  const rgba=g.getImageData(0,0,cols,rows).data
  canvas.width=canvas.height=0
  // Road and frontage exclusions are only used during construction.
  // Keep one bit per accepted half-metre cell for the walking test.
  const cells=new Uint8Array(Math.ceil(cols*rows/8))
  const index=(a,b)=>Math.floor((a+425)*2)+cols*Math.floor((b+640)*2)
  const claimed=i=>!!(cells[i>>3]&(1<<(i&7)))
  const palette=['#b4a384','#a2644f','#bcac91','#c7b692','#91523e']
  for(const [a,b,bearing,w,d,ridge] of plots){
    const rad=bearing*Math.PI/180,c=Math.cos(rad),t=Math.sin(rad)
    const minX=w*Math.abs(c)/2+d*Math.abs(t)/2,minZ=w*Math.abs(t)/2+d*Math.abs(c)/2
    if(a-minX< -425||a+minX>750||b-minZ< -640||b+minZ>495)continue
    const occupied=[]
    let blocked=false
    for(let i=-w/2;i<w/2&&!blocked;i+=.45)for(let j=-d/2;j<d/2;j+=.45){
      const key=index(a+c*i-t*j,b+t*i+c*j)
      if(rgba[4*key+3]>64||claimed(key)){blocked=true;break}
      occupied.push(key)
    }
    if(blocked)continue
    for(const key of occupied)cells[key>>3]|=1<<(key&7)
    const point=(i,j)=>world(a+c*i-t*j,b+t*i+c*j)
    outlines.push([point(-w/2,-d/2),point(w/2,-d/2),point(w/2,d/2),point(-w/2,d/2)])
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
          part(x,y,k*d/2,1.08,1.59,.14,'#354344')
          part(x,y-.8,k*d/2,1.31,.12,.36,'#ddceb1')
          part(x,y+.09,k*(d/2+.1),1.09,.063,.07,'#bba784')
        }
      }
    }
    for(let i=3;i<w;i+=9){
      part(i-w/2,ridge+.28,0,.85,2.16,1.23,'#87523f')
      part(i-w/2,ridge+1.37,0,1,.16,1.36,'#c79975')
    }
  }
  // The tram rails and flagstones share the OS centreline. Intersect the
  // offset lines at bends so the kerb stays continuous on the outside.
  // Index segments by easting so each flagstone run only tests nearby
  // junctions. Include the full width and mitre allowance in each band.
  const bands=new Map()
  const band=x=>Math.floor(x/64)
  for(const [line,w] of streets){
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],da=line[j][0]-a,db=line[j][1]-b
      const pad=w/2+10
      const segment={line,a,b,da,db,length2:da*da+db*db,r:w/2}
      for(let k=band(Math.min(a,a+da)-pad);k<=band(Math.max(a,a+da)+pad);k++){
        if(!bands.has(k))bands.set(k,[])
        bands.get(k).push(segment)
      }
    }
  }
  // Only flags left after clipping at intersections support feet and the camera.
  const flags=new Map()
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
  function pavement(x,z){
    const nearby=flags.get(Math.floor(x/5)*4096+Math.floor(z/5))
    if(nearby)for(const [a,b,c,t,w,d] of nearby){
      const dx=x-a,dz=z-b
      if(Math.abs(dx*c-dz*t)<w&&Math.abs(dx*t+dz*c)<d)return .09
    }
    return 0
  }
  // Tramways Order 1886, route 11. St Aldate’s already has individual
  // flags and Folly Bridge carries its own rails above both channels.
  const aldatesTrack=[[...aldatesLine.slice(0,-3),[433.89,922]],9.2]
  const bridgeApproach=[[[440.26,996],[443,1010],[448,1095]],9.2]
  const rails=[cowleyRoads[0],aldatesTrack,bridgeApproach,abingdonRoads[0],marketRoads[0],marketRoads[2],marketRoads[8],upperHigh,lowerHigh,cowley]
  const slabs=['#b3a892','#baaf99','#afa48f','#b9ab93','#bdb29c']
  const edges=plainKerbs.map(line=>[line,0])
  for(const street of [...clementRoads.filter(([,w])=>w>=4.5),...cowleyRoads.filter(([,w])=>w>=4.5),aldatesTrack,bridgeApproach,...grandpontRoads.filter(([,w])=>w>=4.5),...hinkseyRoads.filter(([,w])=>w>=4.5),...abingdonRoads,...friarsRoads.filter(([,w])=>w>=4.5),...ebbesRoads.filter(([,w])=>w>=4.5),...crossStreets,...northOxfordRoads.filter(([,w])=>w>=4.5),...manorRoads.filter(([,w])=>w>=4.5),...mansfieldRoads.slice(0,2),walton,marstonLink[0],...linkRoads.filter(([,w])=>w>=5),...osneyRoads.filter(([,w,stone])=>stone&&w>=5),...jerichoRoads,...marketRoads,...gilesRoads.filter(([,w])=>w>4),...eastStreets,...plainStreets,...plainRoads.slice(6,12),...edges,...thomasRoads.filter(([,w])=>w>=4.5),castleRoads[1],...northRoads.filter(([,width,stone],i)=>i<7||stone&&width>=4.5)]){
    const [line,width]=street,osney=osneyRoads.includes(street)
    const walk=width?Math.min(2.26,width*.19):1.73
    const normals=line.slice(1).map(([a,b],i)=>{
      const dx=a-line[i][0],dz=b-line[i][1],l=Math.hypot(dx,dz)
      return [-dz/l,dx/l]
    })
    const mitres=line.map((p,i)=>{
      const [a,b]=normals[Math.max(0,i-1)],[c,d]=normals[Math.min(i,normals.length-1)]
      const scale=1/(1+a*c+b*d)
      return [(a+c)*scale,(b+d)*scale]
    })
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i]
      const near=[]
      if(width)for(let k=band(Math.min(a,A));k<=band(Math.max(a,A));k++){
        for(const e of bands.get(k)??[])if(e.line!==line&&
          !(street===lowerHigh&&e.line===botanicRoads[1][0])&&
          Math.max(e.a,e.a+e.da)+e.r+10>=Math.min(a,A)&&Math.min(e.a,e.a+e.da)-e.r-10<=Math.max(a,A)&&
          Math.max(e.b,e.b+e.db)+e.r+10>=Math.min(b,B)&&Math.min(e.b,e.b+e.db)-e.r-10<=Math.max(b,B)&&!near.includes(e))near.push(e)
      }
      function strip(offset,y,h,w,col,rail=false){
        const x=a+offset*mitres[i-1][0],z=b+offset*mitres[i-1][1]
        const dx=A+offset*mitres[i][0]-x,dz=B+offset*mitres[i][1]-z
        const len=Math.hypot(dx,dz),count=Math.ceil(len/(rail?2:1.18)),length=len/count
        const turn=-angle-Math.atan2(dz,dx),cos=Math.cos(turn),sin=Math.sin(turn)
        const half=(length+(rail?.025:-.013))*.5
        for(let j=0;j<count;j++){
          const t=(j+.5)/count,u=x+t*dx,v=z+t*dz
          if(osney&&osneyDeck(a+t*(A-a),b+t*(B-b))!==null)continue
          // Check the inner edge, middle and back of each flag against
          // adjoining carriageways, including oblique lane entrances.
          if(!rail&&near.some(e=>{
            for(const across of [-w*.5,0,w*.5]){
              const du=u-e.a-across*dz/len,dv=v-e.b+across*dx/len
              const f=Math.max(0,Math.min(1,(du*e.da+dv*e.db)/e.length2))
              if((du-f*e.da)**2+(dv-f*e.db)**2<(e.r+length*.45)**2)return true
            }
            return false
          }))continue
          const [X,Z]=world(u,v)
          if(!rail&&w>.2){
            const flag=[X,Z,cos,sin,length/2,w/2]
            const r=Math.hypot(length,w)/2
            for(let m=Math.floor((X-r)/5);m<=Math.floor((X+r)/5);m++)for(let n=Math.floor((Z-r)/5);n<=Math.floor((Z+r)/5);n++){
              const key=m*4096+n
              if(!flags.has(key))flags.set(key,[])
              flags.get(key).push(flag)
            }
          }
          slab(X,y,Z,cos*half,-sin*half,sin*w/2,cos*w/2,h,col||slabs[(i*7+j*3)%slabs.length])
        }
      }
      for(const k of [-1,1]){
        // WMRA, Kingston Road, 1905 postcard. Horse tram terminus at Leckford Road.
        if(rails.includes(street)||street===walton&&b> -865){
          strip(k*.61,.014,.028,.104,'#443b33',true)
          strip(k*.63,.031,.009,.037,'#aaa9a1',true)
        }
        if(street===aldatesTrack)continue
        if(!width&&k<0 || street===cowley&&i<=10 || street===iffley&&i<=2 ||
          street===cowleyPlace&&i<=2 || street===clements&&i<=(k>0?5:4))continue
        strip(k*(width/2+.095),.06,.12,.19,'#c6bba4')
        strip(k*(width/2+.19+walk/2),.045,.09,walk)
      }
    }
  }
  paving.finish()
  s.finish()
  scene.add(group)
  const inPlot=(a,b)=>a>=-425&&a<750&&b>=-640&&b<495&&claimed(index(a,b))
  return {inPlot,pavement}
}
