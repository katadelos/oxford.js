import {apronFlags} from '../../water/canalPaving.js'
import {placed,retain} from '../../core/placement.js'
import {layPaving} from '../../survey/flagstones.js'
import {mitres} from '../../survey/streetProfile.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {timber as beam} from '../../architecture/craft/timber.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {parcel,path} from '../../landscape/cover.js'
import {grid} from '../../survey/southRoads.js'
import {basin,berth,canalLevel} from '../../water/valley.js'

import {wharfSection} from '../../survey/canalSurvey.js'
import {bridges} from '../../water/canalLevels.js'
import {millBridges} from './castleMillBridgeLevels.js'
import {landings,quayCorners,aprons,canalRamps,rampRun,rampHeight,storeBed} from './canalWharfLevels.js'

const [northern,tongue,south,terminal,dock]=landings
const granite=material('weatheredAshlar','#a39785'),silt=material('brick','#70564b')
const wet=material('brick','#503f34'),brick=material('brick','#885543')
const elm=material('wood','#695541'),oak=material('wood','#524332'),iron=material('iron','#453a31')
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
  const p=bridges[1],toe=wharfSection(p.east)
  gradeTerrain(-150,148,56,290,(X,Z,h)=>{
    const [a,b]=grid(X,Z)
    if(b<158||a< -150||a>55||b>285)return storeBed(a,b,h)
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
    // The last cart turn crosses the edge of the modern podium twice.
    // Carry the fall from the scales down to the terminal doors in a
    // single grade. Keep the high side against the New Road wall.
    const x=a-16.21,z=b-256.58,along=.928*x+.372*z,side=.928*z-.372*x
    const weight=Math.min(1,(a-8)/5,(58-a)/5,(b-252)/5,(279-b)/6,(side+13)/10,(16-side)/4)
    if(weight>0){
      const bed=Math.min(-3.46,-5.767+.066*Math.max(0,along)+.046*Math.max(0,side))
      h+=(bed-h)*weight
    }
    // The back of the coal store is below the street. Its bed extends
    // behind the wharf wall, but must not lower the terrain triangle
    // carrying the last flags of the north approach.
    const u=(a-p.x)*p.c-(b-p.z)*p.t,v=(a-p.x)*p.t+(b-p.z)*p.c
    const outside=Math.max(0,Math.abs(u-p.east)-3,Math.abs(v-toe.centre)-toe.edge)
    h+=(storeBed(a,b,h)-h)*Math.min(1,outside/2)
    if(bank>=7)return h
    const grade=canalLevel+Math.max(-1.1,Math.min(.54,bank*.29-.22))
    const t=Math.max(0,(bank-3)/4)
    return grade+(h-grade)*t*t*(3-2*t)
  })
}

function channel(s,line){
  for(let i=1;i<line.length;i++){
    // At the covered dock the internal landing rails close the water.
    if(line===berth&&i===3)continue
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

// Normal to the bisector of the two long quay edges, at the point
// where their 3.34 m inland offsets meet. Stop both runs on this joint.
const north=[-116.24457,180.35601],centre=[-117.08131,183.29070],end=[-117.91805,186.22540]
function local(f,[x,z],[c,t],[a,b]){
  return [(a-x)*c+(b-z)*t-f.w/2,(b-z)*c-(a-x)*t]
}
function bed(f,point,lines,bottom,top,stone){
  const rings=lines.map(([p,q])=>{
    const [x,z]=point(p),[X,Z]=point(q)
    return [[x,bottom,z],[x,top,z],[X,top,Z],[X,bottom,Z]]
  })
  loft(f,reliefColour(stone),rings,{caps:true,smooth:false})
}
function pointFlags(s,joints){
  const f=stretch(s,north,end),data=[]
  const c=(end[0]-north[0])/f.w,t=(end[1]-north[1])/f.w
  const corner=i=>tongue[i].map((v,j)=>v-.59*joints[i][j])
  // Head the short run into the back of the higher coping. Increase
  // the number of whole stones as the courses widen across the point.
  const tip=corner(3),left=corner(2),right=corner(4)
  const along=(p,q,u)=>p.map((v,i)=>v+u*(q[i]-v))
  const cuts=[
    [[-123.12,181.18],[-123.28,181.77],1],
    [left,along(tip,right,.29),1],
    [along(left,north,.154),along(tip,right,.53),2],
    [along(left,north,.302),along(tip,right,.77),2],
    [along(left,north,.451),right,3],
    [along(left,north,.59),along(right,end,.25),4],
    [along(left,north,.723),along(right,end,.5),4],
    [along(left,north,.865),along(right,end,.75),5],
    [north,end,6]
  ]
  const place=p=>local(f,north,[c,t],p)
  bed(f,place,cuts,-.774,.406,granite)
  function point(i,u){
    const [p,q]=cuts[i],[x,z]=place(along(p,q,u))
    data.push(x,.51,z)
  }
  for(let i=1;i<cuts.length;i++){
    const n=cuts[i][2]
    for(let j=0;j<n;j++){
      point(i-1,j/n);point(i,j/n);point(i,(j+1)/n);point(i-1,(j+1)/n)
      data.push((i*3+j*5)%8)
    }
  }
  layPaving(f,data)
}

// Positive z faces the water. Fig 21 shows pale jointed masonry to
// the north, a lower timber rubbing piece against the southern yard.
function edge(s,points,timber=false){
  const joints=mitres(points)
  for(const [first,second] of quayCorners){
    if(first!==points&&second!==points)continue
    joints[points===first?points.length-1:0]=mitres([first.at(-2),second[0],second[1]])[1]
  }
  if(points===tongue){
    joints[3]=[-2.13,-.797]
    pointFlags(s,joints)
  }
  for(let i=1;i<points.length;i++){
    const f=stretch(s,points[i-1],points[i]),w=f.w
    // Keep the long coping blocks and break the bond on the broad
    // bed behind them. The joint widths and courses are inferred.
    // Project both ends onto the mitres of the surveyed channel.
    const data=[],c=(points[i][0]-points[i-1][0])/w,t=(points[i][1]-points[i-1][1])/w
    const offsets=[.17,-.59,-1.26,-1.98,-2.66,-3.34]
    function ends(j,z,apron){
      if(apron&&points===tongue&&(j===2||j===4)){
        const p=j===2?north:end
        return p.map((v,k)=>v+(centre[k]-v)*(-z-.59)/2.75)
      }
      const [a,b]=points[j],[u,v]=joints[j]
      return [a+z*u,b+z*v]
    }
    // The footing must close on the same joints. A square end shows
    // past the coping on the outside of the pointed return.
    const place=p=>local(f,points[i-1],[c,t],p)
    const side=(z,apron)=>[ends(i-1,z,apron),ends(i,z,apron)]
    const lines=offsets.map(side)
    const coping=side(-.59),point=points===tongue&&(i===3||i===4)
    bed(f,place,[side(.144),side(-.52)],-1.419,.051,wet)
    bed(f,place,[side(.126),side(-.502)],.051,.161,silt)
    bed(f,place,[side(.122),side(-.498)],.161,.341,brick)
    bed(f,place,[side(-.27),coping],-.774,.406,granite)
    if(!point)bed(f,place,[lines[1],lines.at(-1)],-.774,.406,granite)
    function corner(v,[[a,b],[A,B]],y){
      const u=a+v*(A-a)-points[i-1][0],d=b+v*(B-b)-points[i-1][1]
      data.push(u*c+d*t-w/2,y,d*c-u*t)
    }
    for(let row=0;row<offsets.length-1;row++){
      if(row&&point)break
      const outside=lines[row],inside=row?lines[row+1]:coping
      const [[x,z],[X,Z]]=outside
      const count=Math.ceil(Math.hypot(X-x,Z-z)/(row?1.04:1.32)),y=row?.51:.54
      let a=0
      for(let j=1;j<=count;j++){
        const b=j===count?1:(j-.44*(row%2))/count
        corner(b,outside,y);corner(a,outside,y)
        corner(a,inside,y);corner(b,inside,y)
        data.push(row?[2,6,1,7,3,2,0][(i+row*3+j*5)%7]:8)
        a=b
      }
    }
    layPaving(f,data)
    if(timber){
      // Let each rubbing piece into the posts at its ends. Set the
      // through-bolts back from the arris struck by a loaded boat.
      const n=Math.ceil(w/2.67),pitch=w/n
      for(let j=0;j<=n;j++){
        const x=j*pitch-w/2
        if(j===n&&i<points.length-1)continue
        beam(f,[x,-.49,.196],[x,.51,.196],{width:.19,depth:.178,colour:oak,chamfer:.011,stop:.13})
        if(j<n)beam(f,[x+.008,.23,.255],[x+pitch-.008,.23,.255],
          {width:.225,depth:.167,colour:elm,chamfer:.021,stop:.055})
        f.cyl(x,.23,.328,.019,.021,.022,iron,8,0,Math.PI/2)
      }
    }
  }
}

function returns(s){
  for(const {x,z,c,t,width,run,drop,head} of aprons){
    const base=s.level(x,z),f=placed(base,x,z,Math.atan2(-t,c),canalLevel-base.height)
    if(!head)f.box(-.63,-.087,0,1.26,1.18,width,granite)
    const tilt=-Math.atan2(drop,run),y=head??.503
    f.box(run/2,y-drop/2-.494/Math.cos(tilt),0,Math.hypot(run,drop),.748,width,granite,0,tilt)
    apronFlags(f,run,width,(u,v)=>[u,y-u*drop/run,v])
  }
}

function towApproach(s,{station,width,side}){
  const b=millBridges[0],length=rampRun
  const base=s.level(b.x,b.z),f=placed(base,b.x,b.z,-b.bearing,-base.height)
  const y=t=>rampHeight(station,t),fall=y(0)-y(length)
  const angle=-Math.atan2(fall,length),mid=-b.edge-length/2
  f.box(station,(y(0)+y(length))/2-1.13,mid,width,2,Math.hypot(length,fall),silt,0,0,angle)
  apronFlags(f,length,width,(u,v)=>[station+v,y(u),-b.edge-u])
  const u=station+side*width/2
  for(let i=0;i<12;i++){
    const run=(i+.5)*length/12,z=-b.edge-run
    f.box(u,y(run)+.026,z,.185,.215,Math.hypot(length,fall)/12-.014,granite,0,0,angle)
  }
  for(let i=0;i<=4;i++){
    const run=i*2
    f.box(u,y(run)+.521,-b.edge-run,.081,1.023,.081,'#373735')
  }
  for(const h of [.52,1.019])f.beam(u,y(0)+h,-b.edge,u,y(8)+h,-b.edge-8,.074,'#373735')
  f.obstacle(u,-b.edge-4,.091,8)
}

export function wharfQuays(s){
  for(const ramp of canalRamps)towApproach(s,ramp)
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
    const f=retain(stretch(s,[x,z],[x,z]),'quay-bollard')
    f.cyl(0,.708,0,.122,.168,.388,iron,12)
    f.cyl(0,.917,0,.217,.217,.086,iron,12)
    f.obstacle(0,0,.28,.28)
  }
  parcel([[-139.9,158.2],[-80.7,152],[-78,180],[-78,182],[-102.5,199.4],
    ...tongue.slice(0,5).reverse(),...northern.toReversed()],grit)
  parcel([[-150,162],[-138,211],[-121,221],[-108.3,209.7],...south.slice(6)],grit)
  parcel([[-95.2,207.6],[-67,191],[-43,201],[14,213],[44,230],[54,250],[70,284],[62,294],
    [45,295],[20,279],[-38,249],[-100,224],[-100,215],...south.slice(0,5).reverse(),...terminal.slice(0,-1).reverse(),...tongue.slice(6,-1).reverse()],grit)
  path([[-81.13,144],[-81.13,152],[-81.4,160]],4.4,track)
  for(const route of [
    [[-75,189],[-78.7,183.8],[-89,186],[-104,184],[-113,181.8],[-119,182.3]],
    [[-80,185],[-80.3,170],[-83,159],[-108,165],[-125,168.5]],
    [[-117,217],[-129.6,202],[-140,188],[-143.98,184.36],[-143.23,181.7]],
    [[46,295],[51,282],[37,265],[18,249],[13,240],[0,232],[-26,222],[-43,215],[-56,214],[-67,209],[-70,199],[-73.8,191.7]],
    [[37,265],[13,261.2],[5,259.6],[-10,248],[-39,240.3],[-63,232.8]],
    [[14,244],[24,240],[28,229]]
  ])path(route,3.16,track)
}
