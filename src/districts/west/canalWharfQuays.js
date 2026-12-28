import {placed} from '../../core/placement.js'
import {Mesh} from 'three'
import {cutPaving,pavingPaint} from '../../survey/flagstones.js'
import {mitres} from '../../survey/streetProfile.js'
import {material} from '../../architecture/materials.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {parcel,path} from '../../landscape/cover.js'
import {grid} from '../../survey/southRoads.js'
import {basin,berth,canalLevel} from '../../water/valley.js'

import {millBridges} from './castleMillBridgeLevels.js'
import {landings,aprons,towRamp,rampHeight} from './canalWharfLevels.js'

const [northern,tongue,south,terminal,dock]=landings
const granite=material('weatheredAshlar','#a39785'),silt=material('brick','#70564b')
const wet=material('brick','#503f34'),brick=material('brick','#885543')
const grit={colour:'#9e907b',height:0,priority:24},track={...grit,colour:'#b4a58a',priority:26}

function stretch(s,[x,z],[X,Z]){
  const base=s.level(x,z)
  const f=placed(base,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),canalLevel-base.height)
  return {...f,w:Math.hypot(X-x,Z-z)}
}

// The valley's four-metre sample pitch rounds over an unsupported bank.
// Bed the vertical faces below the pool and blend back to the surveyed
// surface on the land side. Keep the shared pound and the streets intact.
function landingBeds(){
  const arms=[basin,berth].flatMap(line=>line.slice(1).map(([X,Z,W],i)=>{
    const [x,z,w]=line[i],u=X-x,v=Z-z
    return {x,z,u,v,r:w/2,dr:(W-w)/2,len:u*u+v*v}
  }))
  gradeTerrain(-150,157,55,285,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    if(b<158||a< -150||a>55||b>285)return h
    let bank=60
    for(const {x,z,u,v,r,dr,len} of arms){
      const t=Math.min(1,Math.max(0,((a-x)*u+(b-z)*v)/len))
      bank=Math.min(bank,Math.hypot(a-x-u*t,b-z-v*t)-r-t*dr)
    }
    // Take out the modern podium in the working yards. Ease up the
    // cart approach to New Road. The high ground behind the mews
    // and the road outside the perimeter wall remain on survey.
    const yard=Math.min(b-(210+.19*a),259+.46*a-b,50-a,38+Math.max(0,b-244)*1.24-a,a+81)
    const goods=Math.min(b-(151-.18*(a+100)),174-.65*(a+66)-b,-78-a,a+134)
    const inside=Math.max(0,Math.min(1,Math.max(yard/7,goods/5)))
    const apron=canalLevel+.54+.037*Math.max(0,bank-3)
    h+=(apron-h)*inside
    if(bank>=7)return h
    const grade=canalLevel+Math.max(-1.1,Math.min(.54,bank*.29-.22))
    const t=Math.max(0,(bank-3)/4)
    return grade+(h-grade)*t*t*(3-2*t)
  })
}

function channel(s,line){
  for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],f=stretch(s,p,q)
    const n=Math.ceil(f.w/1.6)
    for(let j=0;j<n;j++){
      const v=(j+.5)/n,x=(v-.5)*f.w
      const [a,b]=f.point(x,0)
      // Keep the full cross section of the Worcester Street deck free.
      const along=(a+103)*.66746-(b-206)*.74464,across=(a+103)*.74464+(b-206)*.66746
      if(Math.abs(along)<9&&Math.abs(across)<6.55)continue
      f.obstacle(x,0,f.w/n+.03,p[2]+v*(q[2]-p[2])-.14)
    }
  }
}

// Positive z faces the water. Fig 21 shows pale jointed masonry to
// the north, a lower timber rubbing piece against the southern yard.
function edge(s,points,timber=false){
  const joints=mitres(points)
  // The short nose on the tongue turns through 128 degrees. Parallel
  // offsets would fold the second bed back through the first. Fan the
  // closing stones to the meeting of the two long inland edges instead.
  const closure=points===tongue?{
    2:[-116.02,183.11],3:[-117.08,183.29],4:[-116.26,184.02]
  }:{}
  if(points===tongue)joints[3]=[-2.13,-.797]
  for(let i=1;i<points.length;i++){
    const f=stretch(s,points[i-1],points[i]),w=f.w
    // The submerged footing projects just beyond the dark splash
    // course. Its tread disappears behind the timber rubbing pieces.
    f.box(0,-.684,-.188,w+.24,1.47,.663,wet)
    f.box(0,.106,-.188,w+.19,.11,.629,silt)
    f.box(0,.251,-.188,w+.16,.18,.62,brick)
    f.box(0,-.184,-1.78,w+.82,1.18,3.12,granite)
    // Keep the long coping blocks and break the bond on the broad
    // bed behind them. The joint widths and courses are inferred.
    // Project both ends onto the mitres of the surveyed channel.
    const data=[],c=(points[i][0]-points[i-1][0])/w,t=(points[i][1]-points[i-1][1])/w
    const bed=[.17,-.59,-1.26,-1.98,-2.66,-3.34]
    function ends(j,z){
      const [a,b]=points[j],[u,v]=joints[j]
      const fan=closure[j],t=fan?Math.max(0,(-z-.59)/2.75):0
      return t?[a-.59*u+t*(fan[0]-a+.59*u),b-.59*v+t*(fan[1]-b+.59*v)]:[a+z*u,b+z*v]
    }
    const lines=bed.map(z=>[ends(i-1,z),ends(i,z)])
    function corner(v,z,y){
      const [[a,b],[A,B]]=lines[z]
      const u=a+v*(A-a)-points[i-1][0],d=b+v*(B-b)-points[i-1][1]
      data.push(u*c+d*t-w/2,y,d*c-u*t)
    }
    for(let row=0;row<bed.length-1;row++){
      const count=Math.ceil(w/(row?1.04:1.32)),y=row?.51:.54
      let a=0
      for(let j=1;j<=count;j++){
        const b=j===count?1:(j-.44*(row%2))/count
        corner(b,row,y);corner(a,row,y)
        corner(a,row+1,y);corner(b,row+1,y)
        data.push(row?[2,6,1,7,3,2,0][(i+row*3+j*5)%7]:8)
        a=b
      }
    }
    const flags=new Mesh(cutPaving(new Float32Array(data)),pavingPaint)
    flags.receiveShadow=true
    f.add(flags)
    const n=Math.ceil(w/1.32)
    if(timber)for(let j=0;j<n;j+=2){
      const x=w*((j+.5)/n-.5)
      f.box(x,.08,.209,.195,.98,.182,'#514439')
    }
    if(timber)f.box(0,.23,.196,w+.083,.247,.185,'#544637')
  }
}

function returns(s){
  for(const {x,z,c,t,width,run,drop,head} of aprons){
    const base=s.level(x,z),f=placed(base,x,z,Math.atan2(-t,c),canalLevel-base.height)
    if(!head)f.box(-.63,-.087,0,1.26,1.18,width,granite)
    const tilt=-Math.atan2(drop,run),n=Math.ceil(run/.83)
    for(let j=0;j<n;j++){
      const u=(j+.5)/n
      f.box(u*run,(head??.503)-u*drop-.434/Math.cos(tilt),0,Math.hypot(run,drop)/n-.01,.868,width,granite,0,tilt)
    }
  }
}

function towApproach(s){
  const b=millBridges[0],{station,width,length}=towRamp
  const base=s.level(b.x,b.z),f=placed(base,b.x,b.z,-b.bearing,-base.height)
  const y=t=>rampHeight(station,t),fall=y(0)-y(length)
  const angle=-Math.atan2(fall,length),mid=-b.edge-length/2
  f.box(station,(y(0)+y(length))/2-1.13,mid,width,2,Math.hypot(length,fall),silt,0,0,angle)
  for(let i=0;i<12;i++){
    const run=(i+.5)*length/12,z=-b.edge-run
    f.box(station,y(run)-.078,z,width,.153,Math.hypot(length,fall)/12-.014,granite,0,0,angle)
    f.box(station-width/2,y(run)+.026,z,.185,.215,Math.hypot(length,fall)/12-.014,granite,0,0,angle)
  }
  const u=station-width/2
  for(let i=0;i<=4;i++){
    const run=i*2
    f.box(u,y(run)+.521,-b.edge-run,.081,1.023,.081,'#373735')
  }
  for(const h of [.52,1.019])f.beam(u,y(0)+h,-b.edge,u,y(8)+h,-b.edge-8,.074,'#373735')
  f.obstacle(u,-b.edge-4,.091,8)
}

export function wharfQuays(s){
  towApproach(s)
  landingBeds()
  returns(s)
  channel(s,basin)
  channel(s,berth)
  for(const line of landings)edge(s,line,line===south)
  // Close the cut at the yard end. Cut boats never turn into the
  // mill stream. Its level and landing works belong to the mill.
  const stop=stretch(s,dock[0],dock[1])
  stop.obstacle(0,0,stop.w,.41)
  const head=stretch(s,terminal[0],terminal.at(-1))
  head.obstacle(0,0,head.w,.26)
  // Aprons in the rail of the quay, crooks at the actual loading
  // stations. Leave the southern tow and the two bridge ramps free.
  for(const [x,z] of [[-125.8,172.71],[-120.3,181.03],[-113,179.81],[-119.53,186.16],
    [-82.1,211.7],[-58.4,221.32],[-37.06,226.25],[-29.45,226.9],[7,239.36],[2.3,249.08],[-27.6,238.46]]){
    const f=stretch(s,[x,z],[x,z])
    f.cyl(0,.708,0,.122,.168,.388,'#373735',9)
    f.cyl(0,.917,0,.217,.217,.086,'#373735',9)
    f.obstacle(0,0,.28,.28)
  }
  parcel([[-139.9,158.2],[-80.7,152],[-78,180],[-78,182],[-102.5,199.4],
    ...tongue.slice(0,5).reverse(),...northern.toReversed()],grit)
  parcel([[-150,162],[-138,211],[-121,221],[-108.3,209.7],...south.slice(6)],grit)
  parcel([[-95.2,207.6],[-67,191],[-43,201],[14,213],[44,230],[54,250],[70,284],[62,294],
    [45,295],[20,279],[-38,249],[-100,224],[-100,215],...south.slice(0,5).reverse(),...terminal.slice(0,-1).reverse(),...tongue.slice(6,-1).reverse()],grit)
  for(const route of [
    [[-75,189],[-78.7,183.8],[-89,186],[-104,184],[-113,181.8],[-119,182.3]],
    [[-80,185],[-80.3,170],[-83,159],[-108,165],[-125,168.5]],
    [[-117,217],[-129.6,202],[-140,188],[-143.98,184.36],[-143.23,181.7]],
    [[46,295],[51,282],[37,265],[18,249],[13,240],[0,232],[-26,222],[-43,215],[-56,214],[-67,209],[-70,199],[-73.8,191.7]],
    [[37,265],[13,261.2],[5,259.6],[-10,248],[-39,240.3],[-63,232.8]],
    [[14,244],[24,240],[28,229]]
  ])path(route,3.16,track)
}
